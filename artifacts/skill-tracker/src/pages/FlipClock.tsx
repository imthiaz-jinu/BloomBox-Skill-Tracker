import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "15 min", seconds: 15 * 60 },
  { label: "30 min", seconds: 30 * 60 },
  { label: "60 min", seconds: 60 * 60 },
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

interface FlipDigitProps {
  value: string;
  prevValue: string;
}

function FlipDigit({ value, prevValue }: FlipDigitProps) {
  const [flipping, setFlipping] = useState(false);
  // displayLower holds the OLD digit for the entire animation duration so the
  // static lower half never reveals the new number before the bottom flap
  // rotates in to cover it. Both state updates at 520ms are React-batched →
  // single render → no visible flash when the bottom flap unmounts.
  const [displayLower, setDisplayLower] = useState(value);
  const prevRef = useRef(prevValue);

  useEffect(() => {
    if (value !== prevRef.current) {
      const oldVal = prevRef.current;   // capture before overwriting
      prevRef.current = value;

      setDisplayLower(oldVal);          // pin lower half to old digit
      setFlipping(true);

      // After both flaps finish (260ms top + 260ms bottom = 520ms total),
      // atomically clear the flip state and reveal new digit in lower half.
      const t = setTimeout(() => {
        setFlipping(false);
        setDisplayLower(value);
      }, 520);

      return () => clearTimeout(t);
    }
  }, [value]);

  // Each half is its own absolute panel (not nested in a wrapper card).
  // The inner text div is h-[200%] — twice the half-height = full card height —
  // so the digit is centered across the whole card. Overflow:hidden on the half
  // clips away the unwanted portion: upper half sees only the top, lower sees only the bottom.
  const half = "absolute left-0 right-0 h-1/2 overflow-hidden bg-card border border-card-border";
  const inner = "absolute left-0 right-0 h-[200%] flex items-center justify-center";
  const digit = "text-4xl md:text-5xl font-bold tabular-nums text-foreground";

  return (
    <div className="relative w-16 h-20 md:w-20 md:h-28 select-none" style={{ perspective: "300px" }}>

      {/* ── Static upper half ── always shows new value immediately (top flap covers it) */}
      <div className={cn(half, "top-0 rounded-t-xl border-b-0 shadow-sm")}>
        <div className={cn(inner, "top-0")}>
          <span className={digit}>{value}</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-border/50" />
      </div>

      {/* ── Static lower half ── shows displayLower (old during flip, new after) */}
      <div className={cn(half, "bottom-0 rounded-b-xl border-t-0 shadow-sm")}>
        <div className={cn(inner, "bottom-0")}>
          <span className={digit}>{displayLower}</span>
        </div>
      </div>

      {/* ── Flip top flap ── prev digit's top half folds away (0° → -90°) */}
      {flipping && (
        <div
          className={cn(half, "top-0 rounded-t-xl border-b-0 shadow-md z-10")}
          style={{
            transformOrigin: "bottom center",
            animation: "flipTop 0.26s ease-in forwards",
            backfaceVisibility: "hidden",
          }}
        >
          <div className={cn(inner, "top-0")}>
            <span className={digit}>{prevValue}</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-px bg-border/50" />
        </div>
      )}

      {/* ── Flip bottom flap ── new digit's bottom half unfolds in (90° → 0°)
           fill-mode `both`: holds rotateX(90deg) during the 260ms delay so the
           flap stays perpendicular (invisible) until it actually starts rotating. */}
      {flipping && (
        <div
          className={cn(half, "bottom-0 rounded-b-xl border-t-0 shadow-md z-10")}
          style={{
            transformOrigin: "top center",
            animation: "flipBottom 0.26s ease-out 0.26s both",
            backfaceVisibility: "hidden",
          }}
        >
          <div className={cn(inner, "bottom-0")}>
            <span className={digit}>{value}</span>
          </div>
        </div>
      )}
    </div>
  );
}

interface DigitGroupProps {
  current: string;
  prev: string;
  label: string;
}

function DigitGroup({ current, prev, label }: DigitGroupProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex gap-1">
        <FlipDigit value={current[0]} prevValue={prev[0]} />
        <FlipDigit value={current[1]} prevValue={prev[1]} />
      </div>
      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{label}</span>
    </div>
  );
}

export default function FlipClock() {
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [prevRemaining, setPrevRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [customInput, setCustomInput] = useState("");
  const [customError, setCustomError] = useState("");

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Use a ref for the tick fn so the effect doesn't need it as a dep — prevents duplicate intervals
  const tickFnRef = useRef<() => void>(() => {});
  tickFnRef.current = () => {
    setRemaining((r) => {
      if (r <= 1) {
        // Clear interval immediately inside the tick to avoid extra calls
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setRunning(false);
        setDone(true);
        return 0;
      }
      setPrevRemaining(r);
      return r - 1;
    });
  };

  // Single effect that starts/stops the interval. `running` is the only dep.
  useEffect(() => {
    // Always clear any existing interval first — this is the duplicate-timer fix
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (running) {
      intervalRef.current = setInterval(() => tickFnRef.current(), 1000);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running]);

  const applyPreset = useCallback((secs: number) => {
    // Explicitly clear interval before any state changes
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setRunning(false);
    setDone(false);
    setTotalSeconds(secs);
    setRemaining(secs);
    setPrevRemaining(secs);
    setCustomInput("");
    setCustomError("");
  }, []);

  function handleCustomSet() {
    const mins = parseInt(customInput, 10);
    if (isNaN(mins) || mins < 1 || mins > 480) {
      setCustomError("Enter a number between 1 and 480.");
      return;
    }
    setCustomError("");
    applyPreset(mins * 60);
  }

  function reset() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setRunning(false);
    setDone(false);
    setRemaining(totalSeconds);
    setPrevRemaining(totalSeconds);
  }

  function toggleRunning() {
    if (done) return;
    setRunning((r) => !r);
  }

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const prevMins = Math.floor(prevRemaining / 60);
  const prevSecs = prevRemaining % 60;
  const progress = totalSeconds > 0 ? (totalSeconds - remaining) / totalSeconds : 0;
  const circumference = 2 * Math.PI * 90;

  return (
    <div className="px-6 py-12 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Timer className="w-5 h-5 text-primary" />
          <h2 className="text-2xl font-bold text-foreground">Focus Timer</h2>
        </div>
        <p className="text-muted-foreground text-sm">Set your session timer and stay in the zone.</p>
      </motion.div>

      {/* Preset buttons */}
      <motion.div
        className="flex flex-wrap justify-center gap-3 mb-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        {PRESETS.map(({ label, seconds }) => (
          <button
            key={label}
            onClick={() => applyPreset(seconds)}
            className={cn(
              "px-5 py-2 rounded-xl text-sm font-medium border transition-all duration-150",
              totalSeconds === seconds && !customInput
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card text-foreground border-border hover:border-primary/40 hover:bg-accent"
            )}
          >
            {label}
          </button>
        ))}
      </motion.div>

      {/* Custom input */}
      <motion.div
        className="flex flex-col items-center gap-1.5 mb-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
      >
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={480}
            value={customInput}
            onChange={(e) => { setCustomInput(e.target.value); setCustomError(""); }}
            onKeyDown={(e) => e.key === "Enter" && handleCustomSet()}
            placeholder="Custom (min)"
            className="w-36 px-3 py-2 rounded-xl border border-border bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
          <button
            onClick={handleCustomSet}
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Set
          </button>
        </div>
        {customError && <p className="text-xs text-destructive">{customError}</p>}
      </motion.div>

      {/* Clock + progress ring */}
      <motion.div
        className="flex flex-col items-center gap-8"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.12 }}
      >
        <div className="relative flex items-center justify-center">
          <svg width="240" height="240" className="absolute -rotate-90">
            <circle cx="120" cy="120" r="90" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
            <circle
              cx="120" cy="120" r="90" fill="none" stroke="currentColor" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="text-primary transition-all duration-1000"
            />
          </svg>

          <div className="flex items-center gap-3 z-10">
            <DigitGroup current={pad(mins)} prev={pad(prevMins)} label="min" />
            <div className="flex flex-col gap-2.5 pb-5">
              <div className="w-2 h-2 rounded-full bg-primary opacity-80" />
              <div className="w-2 h-2 rounded-full bg-primary opacity-80" />
            </div>
            <DigitGroup current={pad(secs)} prev={pad(prevSecs)} label="sec" />
          </div>
        </div>

        {done && (
          <motion.p
            className="text-primary font-semibold text-sm"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Session complete! Great work.
          </motion.p>
        )}

        <div className="flex items-center gap-4">
          <button
            onClick={reset}
            className="w-11 h-11 rounded-full border border-border bg-card flex items-center justify-center hover:bg-accent hover:border-primary/30 transition-all"
            aria-label="Reset"
          >
            <RotateCcw className="w-4.5 h-4.5 text-muted-foreground" />
          </button>

          <button
            onClick={toggleRunning}
            disabled={done}
            className={cn(
              "w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all duration-150",
              done
                ? "bg-muted text-muted-foreground cursor-not-allowed"
                : "bg-primary text-primary-foreground hover:opacity-90 hover:scale-105 active:scale-95"
            )}
            aria-label={running ? "Pause" : "Start"}
          >
            {running ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 translate-x-0.5" />}
          </button>

          <div className="w-11 h-11" />
        </div>

        <p className="text-xs text-muted-foreground">
          {Math.round(progress * 100)}% complete{running && " · focus mode on"}
        </p>
      </motion.div>
    </div>
  );
}
