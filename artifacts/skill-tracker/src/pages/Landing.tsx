import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  BookOpen,
  Clock,
  BookMarked,
  StickyNote,
  Timer,
  TrendingUp,
  Zap,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useDarkMode } from "@/hooks/useDarkMode";

function BloomBoxLogo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Box */}
      <rect x="3" y="19" width="26" height="10" rx="3" fill="#FDA481" />
      <rect x="3" y="19" width="26" height="4" rx="2" fill="#B4182D" opacity="0.6" />
      {/* Stem */}
      <rect x="15" y="11" width="2" height="10" rx="1" fill="#FDA481" opacity="0.65" />
      {/* 6 petals */}
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#FDA481" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#FDA481" transform="rotate(60 16 8)" opacity="0.75" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#B4182D" transform="rotate(120 16 8)" opacity="0.85" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#FDA481" transform="rotate(180 16 8)" opacity="0.6" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#B4182D" transform="rotate(240 16 8)" opacity="0.75" />
      <ellipse cx="16" cy="8" rx="2.2" ry="4.5" fill="#FDA481" transform="rotate(300 16 8)" opacity="0.85" />
      {/* Center */}
      <circle cx="16" cy="8" r="2.8" fill="#54162B" />
      <circle cx="16" cy="8" r="1.4" fill="#FDA481" opacity="0.8" />
    </svg>
  );
}

const features = [
  {
    icon: TrendingUp,
    title: "Track Your Growth",
    desc: "Visualize progress with a 30-day chart, streak tracker, and session ratings.",
    color: "#FDA481",
  },
  {
    icon: BookOpen,
    title: "Organize Your Skills",
    desc: "Group skills by category and level — see exactly where you stand in each area.",
    color: "#B4182D",
  },
  {
    icon: Clock,
    title: "Log Practice Sessions",
    desc: "Record how long you practiced and how it felt. Small logs compound into mastery.",
    color: "#FDA481",
  },
  {
    icon: BookMarked,
    title: "Resource Library",
    desc: "Attach books, videos, courses, and links to any skill for instant reference.",
    color: "#B4182D",
  },
  {
    icon: StickyNote,
    title: "Skill Scratchpad",
    desc: "Jot notes, ideas, and breakthroughs — autosaved and always within reach.",
    color: "#FDA481",
  },
  {
    icon: Timer,
    title: "Focus Timer",
    desc: "A flip-clock countdown to lock in focused sessions. No distractions.",
    color: "#B4182D",
  },
];

const promises = [
  "See your progress compound week over week",
  "Build consistency with daily streak tracking",
  "Keep everything — notes, resources, sessions — in one place",
];

export default function Landing() {
  const { isDark, toggle } = useDarkMode();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BloomBoxLogo size={32} />
            <span className="font-bold text-foreground text-lg tracking-tight">BloomBox</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <Link href="/sessions" className="hover:text-foreground transition-colors">Sessions</Link>
            <Link href="/timer" className="hover:text-foreground transition-colors">Timer</Link>
          </nav>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="w-9 h-9 rounded-lg border border-border flex items-center justify-center hover:bg-accent transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              href="/dashboard"
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border bg-card text-foreground text-sm font-medium hover:bg-accent transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex-1 flex items-center justify-center px-6 py-28 text-center overflow-hidden">
        {/* Background gradient orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{ background: "radial-gradient(circle, #FDA481, transparent)" }}
          />
          <div
            className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full opacity-8 blur-3xl"
            style={{ background: "radial-gradient(circle, #B4182D, transparent)" }}
          />
        </div>

        <div className="relative max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-8 uppercase tracking-widest"
          >
            <Sparkles className="w-3 h-3" /> Your personal growth system
          </motion.div>

          <motion.h1
            className="text-5xl md:text-7xl font-extrabold text-foreground leading-[1.05] mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            Make huge
            <br />
            <span className="text-primary">impacts</span> in your life.
          </motion.h1>

          <motion.p
            className="text-xl text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.18 }}
          >
            The gap between who you are and who you could be is built one session at a time.
            BloomBox helps you close it — deliberately, consistently, beautifully.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28 }}
          >
            <Link
              href="/dashboard"
              className="group flex items-center gap-2.5 px-8 py-4 rounded-2xl font-bold text-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, #FDA481, #B4182D)",
                color: "#fff",
              }}
            >
              <Zap className="w-5 h-5" />
              Start Now
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="flex items-center gap-2 px-6 py-4 rounded-2xl border border-border bg-card text-foreground font-medium hover:border-primary/40 hover:bg-accent transition-all"
            >
              See how it works
            </a>
          </motion.div>

          {/* Promise list */}
          <motion.ul
            className="flex flex-col sm:flex-row flex-wrap justify-center gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.38 }}
          >
            {promises.map((p) => (
              <li key={p} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                {p}
              </li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-24 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Built for serious learners
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto text-lg">
              Every feature exists to help you practice smarter and stay accountable to yourself.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                className="group bg-card border border-card-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-lg transition-all duration-200"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: color + "22" }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-24 border-t border-border">
        <motion.div
          className="max-w-2xl mx-auto text-center"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex justify-center">
            <BloomBoxLogo size={52} />
          </div>
          <h2 className="text-4xl font-bold text-foreground mt-6 mb-4">
            Your best self is waiting.
          </h2>
          <p className="text-muted-foreground mb-10 max-w-md mx-auto text-lg">
            Start with one skill. Log one session. Watch what happens when you show up every day.
          </p>
          <Link
            href="/skills"
            className="inline-flex items-center gap-2.5 px-10 py-4 rounded-2xl font-bold text-lg text-white shadow-xl hover:-translate-y-0.5 hover:shadow-2xl transition-all duration-200"
            style={{ background: "linear-gradient(135deg, #FDA481, #B4182D)" }}
          >
            <Zap className="w-5 h-5" /> Start Growing
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BloomBoxLogo size={22} />
            <span className="text-sm font-bold text-foreground">BloomBox</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
            <Link href="/skills" className="hover:text-foreground transition-colors">Skills</Link>
            <Link href="/sessions" className="hover:text-foreground transition-colors">Sessions</Link>
            <Link href="/timer" className="hover:text-foreground transition-colors">Timer</Link>
            <Link href="/profile" className="hover:text-foreground transition-colors">Profile</Link>
          </div>
          <p className="text-xs text-muted-foreground">Bloom intentionally.</p>
        </div>
      </footer>
    </div>
  );
}
