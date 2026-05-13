import { useState } from "react";
import {
  useListSessions, useListSkills, useCreateSession, useDeleteSession,
  getListSessionsQueryKey, getGetDashboardSummaryQueryKey, getGetActivityFeedQueryKey,
  getListSkillSessionsQueryKey, getGetSkillQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Clock, Star } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  skillId: z.coerce.number().min(1, "Select a skill"),
  durationMinutes: z.coerce.number().min(1, "At least 1 minute"),
  selfRating: z.number().min(1).max(10),
  notes: z.string().optional(),
  date: z.string().min(1),
});

type FormValues = z.infer<typeof schema>;

function formatMinutes(m: number) {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

export default function Sessions() {
  const { data: sessions, isLoading } = useListSessions();
  const { data: skills } = useListSkills();
  const createSession = useCreateSession();
  const deleteSession = useDeleteSession();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(7);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      durationMinutes: 30,
      selfRating: 7,
    },
  });

  const onSubmit = (values: FormValues) => {
    createSession.mutate(
      { data: { ...values, selfRating: rating } },
      {
        onSuccess: (session) => {
          queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListSkillSessionsQueryKey(values.skillId) });
          queryClient.invalidateQueries({ queryKey: getGetSkillQueryKey(values.skillId) });
          toast({ title: "Session logged" });
          setOpen(false);
          reset({ date: new Date().toISOString().split("T")[0], durationMinutes: 30, selfRating: 7 });
          setRating(7);
        },
        onError: () => toast({ title: "Error", description: "Could not log session.", variant: "destructive" }),
      }
    );
  };

  const handleDelete = (id: number, skillId: number) => {
    deleteSession.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListSkillSessionsQueryKey(skillId) });
          queryClient.invalidateQueries({ queryKey: getGetSkillQueryKey(skillId) });
          toast({ title: "Session deleted" });
        },
      }
    );
  };

  const grouped = sessions?.reduce(
    (acc, s) => {
      const key = s.date;
      if (!acc[key]) acc[key] = [];
      acc[key].push(s);
      return acc;
    },
    {} as Record<string, typeof sessions>
  ) ?? {};

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold text-foreground">Sessions</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {sessions ? `${sessions.length} session${sessions.length !== 1 ? "s" : ""} logged` : "Loading..."}
          </p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Log session
        </Button>
      </motion.div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : sessions?.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <Clock className="w-12 h-12 text-muted-foreground/40 mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No sessions yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Log your first learning session to start tracking.</p>
          <Button onClick={() => setOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Log your first session
          </Button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {sortedDates.map((date, di) => (
              <motion.div
                key={date}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: di * 0.04 }}
              >
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">{date}</h3>
                <div className="space-y-2">
                  {grouped[date]?.map((session, si) => (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: di * 0.04 + si * 0.03 }}
                      className="group flex items-start gap-4 bg-card border border-card-border rounded-xl p-4 hover:border-primary/20 transition-all"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-foreground">{session.skillName}</span>
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" /> {formatMinutes(session.durationMinutes)}
                          </span>
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-amber-400" /> {session.selfRating}/10
                          </span>
                        </div>
                        {session.notes && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{session.notes}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(session.id, session.skillId)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Log session dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Log a learning session</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Skill</Label>
              <Select onValueChange={(v) => setValue("skillId", parseInt(v))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a skill..." />
                </SelectTrigger>
                <SelectContent>
                  {skills?.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.skillId && <p className="text-xs text-destructive">{errors.skillId.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="dur">Duration (min)</Label>
                <Input id="dur" type="number" min={1} {...register("durationMinutes")} />
                {errors.durationMinutes && <p className="text-xs text-destructive">{errors.durationMinutes.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sdate">Date</Label>
                <Input id="sdate" type="date" {...register("date")} />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>How did it feel? ({rating}/10)</Label>
              </div>
              <Slider
                min={1}
                max={10}
                step={1}
                value={[rating]}
                onValueChange={([v]) => setRating(v)}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Rough</span>
                <span>Excellent</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="snotes">Notes (optional)</Label>
              <Textarea id="snotes" placeholder="What did you work on?" rows={3} {...register("notes")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createSession.isPending}>
                {createSession.isPending ? "Saving..." : "Log session"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
