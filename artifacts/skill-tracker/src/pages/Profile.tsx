import { useState } from "react";
import { useGetProfile, useUpdateProfile, useGetDashboardSummary, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { User, Clock, BookOpen, Flame, Star, Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { sanitizeText } from "@/lib/sanitize";

function formatMinutes(m: number) {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

export default function Profile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: profile, isLoading } = useGetProfile();
  const { data: summary } = useGetDashboardSummary();
  const updateProfile = useUpdateProfile();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [goal, setGoal] = useState("");

  const startEdit = () => {
    setName(profile?.name ?? "");
    setBio(profile?.bio ?? "");
    setGoal(profile?.goal ?? "");
    setEditing(true);
  };

  const save = () => {
    if (!name.trim()) { toast({ title: "Name is required", variant: "destructive" }); return; }
    updateProfile.mutate(
      { data: { name: sanitizeText(name, 100), bio: sanitizeText(bio, 500), goal: sanitizeText(goal, 200) } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
          toast({ title: "Profile updated" });
          setEditing(false);
        },
        onError: () => toast({ title: "Error", description: "Could not update profile.", variant: "destructive" }),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="px-6 py-8 max-w-2xl mx-auto space-y-4">
        <div className="h-32 rounded-xl bg-muted animate-pulse" />
        <div className="h-20 rounded-xl bg-muted animate-pulse" />
      </div>
    );
  }

  return (
    <div className="px-6 py-8 max-w-2xl mx-auto space-y-6">
      <motion.h2
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-foreground"
      >
        Profile
      </motion.h2>

      {/* Profile card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-card-border rounded-xl p-6"
      >
        <div className="flex items-start gap-4 mb-5">
          <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
            <User className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="pname">Name</Label>
                  <Input
                    id="pname"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="max-w-xs"
                  />
                </div>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-foreground">{profile?.name ?? "Learner"}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Member since {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "—"}
                </p>
              </>
            )}
          </div>
          {editing ? (
            <div className="flex gap-2">
              <Button size="sm" onClick={save} disabled={updateProfile.isPending} className="gap-1.5">
                <Check className="w-3.5 h-3.5" /> Save
              </Button>
              <Button size="sm" variant="outline" onClick={() => setEditing(false)} className="gap-1.5">
                <X className="w-3.5 h-3.5" /> Cancel
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="outline" onClick={startEdit} className="gap-1.5">
              <Edit2 className="w-3.5 h-3.5" /> Edit
            </Button>
          )}
        </div>

        {editing ? (
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="pbio">Bio</Label>
              <Textarea
                id="pbio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A little about you and what you're learning..."
                rows={3}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="pgoal">Learning goal</Label>
              <Input
                id="pgoal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. Get better at TypeScript in 3 months"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {profile?.bio ? (
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">About</p>
                <p className="text-sm text-foreground">{profile.bio}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No bio added yet.</p>
            )}
            {profile?.goal && (
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Current goal</p>
                <div className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <p className="text-sm text-foreground">{profile.goal}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-card-border rounded-xl p-6"
      >
        <h3 className="text-sm font-semibold text-foreground mb-4">Your stats</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: BookOpen, label: "Skills", value: summary?.totalSkills ?? 0, color: "text-blue-500" },
            { icon: Clock, label: "Time logged", value: formatMinutes(summary?.totalMinutes ?? 0), color: "text-amber-500" },
            { icon: Flame, label: "Day streak", value: `${summary?.streakDays ?? 0}d`, color: "text-red-500" },
            { icon: Star, label: "Avg rating", value: summary?.avgRating ? `${summary.avgRating}/10` : "—", color: "text-purple-500" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="text-center p-3 rounded-lg bg-muted/40">
              <Icon className={`w-5 h-5 mx-auto mb-1.5 ${color}`} />
              <p className="text-lg font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {summary?.topSkill && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-primary/5 border border-primary/15 rounded-xl p-5"
        >
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Most practiced skill</p>
          <p className="text-lg font-semibold text-foreground">{summary.topSkill}</p>
          <p className="text-sm text-muted-foreground mt-0.5">Keep that momentum going.</p>
        </motion.div>
      )}
    </div>
  );
}
