import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  Clock,
  BookMarked,
  StickyNote,
  Timer,
  GraduationCap,
  ArrowRight,
  Sun,
  Moon,
  TrendingUp,
  Flame,
  Star,
} from "lucide-react";
import { useDarkMode } from "@/hooks/useDarkMode";

const features = [
  {
    icon: LayoutDashboard,
    title: "Analytics Dashboard",
    desc: "See your streak, total hours, and a 30-day growth chart at a glance.",
    color: "#8B6348",
  },
  {
    icon: BookOpen,
    title: "Skill Management",
    desc: "Organize every skill you're learning with levels, categories, and descriptions.",
    color: "#7A8B48",
  },
  {
    icon: Clock,
    title: "Session Logging",
    desc: "Log practice sessions with duration and self-rating to track quality over time.",
    color: "#4878A0",
  },
  {
    icon: BookMarked,
    title: "Resource Shelf",
    desc: "Save books, videos, articles, and course links alongside each skill.",
    color: "#A04848",
  },
  {
    icon: StickyNote,
    title: "Scratchpad Notes",
    desc: "A dedicated notes area per skill — autosaved as you type.",
    color: "#7048A0",
  },
  {
    icon: Timer,
    title: "Focus Timer",
    desc: "A flip-clock countdown timer with 15, 30, and 60-minute presets.",
    color: "#A07848",
  },
];

const stats = [
  { icon: TrendingUp, label: "Skills tracked", value: "Unlimited" },
  { icon: Flame, label: "Streak tracking", value: "Daily" },
  { icon: Star, label: "Session ratings", value: "1–10 scale" },
];

export default function Landing() {
  const { isDark, toggle } = useDarkMode();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-4.5 h-4.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-lg">SkillTrack</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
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
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Open App <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-6 py-24 text-center">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/8 text-primary text-xs font-medium mb-8">
              <Flame className="w-3 h-3" /> Personal skill tracker
            </div>
          </motion.div>

          <motion.h1
            className="text-5xl md:text-6xl font-bold text-foreground leading-tight mb-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            Master any skill,
            <br />
            <span className="text-primary">one session at a time.</span>
          </motion.h1>

          {/* Inspiring quote */}
          <motion.blockquote
            className="relative mx-auto max-w-xl mb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.18 }}
          >
            <div className="border-l-4 border-primary/50 pl-5 py-1 text-left">
              <p className="text-base md:text-lg text-muted-foreground italic leading-relaxed">
                "We are what we repeatedly do. Excellence, then, is not an act, but a habit."
              </p>
              <footer className="mt-2 text-xs font-semibold text-primary uppercase tracking-wide">
                — Aristotle
              </footer>
            </div>
          </motion.blockquote>

          <motion.p
            className="text-muted-foreground text-lg mb-10 max-w-lg mx-auto leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.24 }}
          >
            Log practice sessions, track your progress, organize resources, and watch your
            consistency build day by day.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32 }}
          >
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <LayoutDashboard className="w-4 h-4" /> Open Dashboard
            </Link>
            <Link
              href="/skills"
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card text-foreground font-medium hover:border-primary/40 hover:bg-accent transition-all"
            >
              <BookOpen className="w-4 h-4" /> Explore Skills
            </Link>
          </motion.div>

          {/* Mini stats */}
          <motion.div
            className="flex flex-wrap justify-center gap-6 mt-14"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.42 }}
          >
            {stats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="w-4 h-4 text-primary" />
                <span className="font-semibold text-foreground">{value}</span>
                <span>{label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-20 bg-card border-t border-border">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold text-foreground mb-3">
              Everything you need to grow
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              A focused set of tools designed around how deliberate practice actually works.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                className="group bg-background border border-border rounded-2xl p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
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

      {/* CTA Banner */}
      <section className="px-6 py-20 border-t border-border">
        <motion.div
          className="max-w-2xl mx-auto text-center"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-6">
            <GraduationCap className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Start your streak today.
          </h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Every expert was once a beginner. Log your first session and let consistency do the rest.
          </p>
          <Link
            href="/sessions"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
          >
            <Clock className="w-4 h-4" /> Log a Session
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
              <GraduationCap className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="text-sm font-semibold text-foreground">SkillTrack</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
            <Link href="/skills" className="hover:text-foreground transition-colors">Skills</Link>
            <Link href="/sessions" className="hover:text-foreground transition-colors">Sessions</Link>
            <Link href="/timer" className="hover:text-foreground transition-colors">Timer</Link>
            <Link href="/profile" className="hover:text-foreground transition-colors">Profile</Link>
          </div>
          <p className="text-xs text-muted-foreground">Stay consistent. Keep growing.</p>
        </div>
      </footer>
    </div>
  );
}
