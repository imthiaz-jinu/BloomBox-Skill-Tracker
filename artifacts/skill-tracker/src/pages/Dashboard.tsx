import { useGetDashboardSummary, useGetActivityFeed, useGetGrowthStats, useListSkills } from "@workspace/api-client-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Clock, BookOpen, Flame, Star, TrendingUp, ChevronRight } from "lucide-react";
import { format, parseISO } from "date-fns";

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-card-border rounded-xl p-5 flex items-start gap-4"
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-foreground mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

function formatMinutes(m: number) {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

function RatingDots({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 10 }).map((_, i) => (
        <div
          key={i}
          className={`w-1.5 h-1.5 rounded-full ${i < rating ? "bg-primary" : "bg-border"}`}
        />
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: activity, isLoading: loadingActivity } = useGetActivityFeed();
  const { data: growth, isLoading: loadingGrowth } = useGetGrowthStats();
  const { data: skills } = useListSkills();

  const chartData = growth?.slice(-14).map((g) => ({
    date: format(parseISO(g.date), "MMM d"),
    minutes: g.minutes,
    sessions: g.sessions,
  })) ?? [];

  return (
    <div className="px-6 py-8 max-w-6xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
        <p className="text-muted-foreground text-sm mt-1">Track your progress and keep the momentum going.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={BookOpen}
          label="Skills"
          value={loadingSummary ? "—" : summary?.totalSkills ?? 0}
          sub="being tracked"
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          icon={Clock}
          label="Total time"
          value={loadingSummary ? "—" : formatMinutes(summary?.totalMinutes ?? 0)}
          sub={`${summary?.totalSessions ?? 0} sessions`}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          icon={Flame}
          label="Streak"
          value={loadingSummary ? "—" : `${summary?.streakDays ?? 0} days`}
          sub="keep it up"
          color="bg-red-50 text-red-500"
        />
        <StatCard
          icon={Star}
          label="Avg rating"
          value={loadingSummary ? "—" : summary?.avgRating ? `${summary.avgRating}/10` : "—"}
          sub={summary?.topSkill ? `Top: ${summary.topSkill}` : "no sessions yet"}
          color="bg-purple-50 text-purple-600"
        />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Growth chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 bg-card border border-card-border rounded-xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Growth (last 14 days)</h3>
          </div>
          {loadingGrowth ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Loading...</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradMinutes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(25 35% 45%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(25 35% 45%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(30 15% 90%)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: "white", border: "1px solid hsl(30 15% 90%)", borderRadius: 8, fontSize: 12 }}
                  formatter={(v: number) => [`${v}m`, "Minutes"]}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="hsl(25 35% 45%)"
                  strokeWidth={2}
                  fill="url(#gradMinutes)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Recent activity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-2 bg-card border border-card-border rounded-xl p-5"
        >
          <h3 className="font-semibold text-foreground text-sm mb-4">Recent activity</h3>
          {loadingActivity ? (
            <div className="text-muted-foreground text-sm">Loading...</div>
          ) : activity?.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground text-sm">No sessions yet.</p>
              <Link href="/sessions" className="text-primary text-sm underline mt-1 inline-block">Log your first session</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activity?.slice(0, 5).map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-3"
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0"
                    style={{ backgroundColor: item.skillColor }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item.skillName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">{formatMinutes(item.durationMinutes)}</span>
                      <RatingDots rating={item.selfRating} />
                    </div>
                    <p className="text-xs text-muted-foreground">{item.date}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Skills overview */}
      {skills && skills.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-card-border rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-foreground text-sm">Your skills</h3>
            <Link href="/skills" className="text-xs text-primary flex items-center gap-1 hover:underline">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {skills.slice(0, 3).map((skill, i) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.06 }}
              >
                <Link
                  href={`/skills/${skill.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-accent/40 transition-all duration-150"
                >
                  <div className="w-8 h-8 rounded-lg flex-shrink-0" style={{ backgroundColor: skill.color + "22" }}>
                    <div className="w-full h-full rounded-lg flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: skill.color }} />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{skill.name}</p>
                    <p className="text-xs text-muted-foreground">{formatMinutes(skill.totalMinutes)} logged</p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
