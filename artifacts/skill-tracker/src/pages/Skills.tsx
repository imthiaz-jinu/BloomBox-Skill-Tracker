import { useState } from "react";
import { useListSkills, useCreateSkill, useDeleteSkill, getListSkillsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Plus, Trash2, ChevronRight, BookOpen } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { sanitizeText } from "@/lib/sanitize";

const COLORS = [
  "#6366f1", "#f97316", "#a855f7", "#3b82f6", "#10b981",
  "#f59e0b", "#ef4444", "#06b6d4", "#84cc16", "#ec4899",
];

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  description: z.string().optional(),
  color: z.string(),
});

type FormValues = z.infer<typeof schema>;

function formatMinutes(m: number) {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

export default function Skills() {
  const { data: skills, isLoading } = useListSkills();
  const createSkill = useCreateSkill();
  const deleteSkill = useDeleteSkill();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { level: "beginner", color: COLORS[0] },
  });

  const onSubmit = (values: FormValues) => {
    createSkill.mutate(
      { data: { ...values, color: selectedColor, name: sanitizeText(values.name, 100), category: sanitizeText(values.category, 100), description: sanitizeText(values.description, 500) } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSkillsQueryKey() });
          toast({ title: "Skill added", description: `"${values.name}" is ready to track.` });
          setOpen(false);
          reset();
          setSelectedColor(COLORS[0]);
        },
        onError: () => toast({ title: "Error", description: "Could not add skill.", variant: "destructive" }),
      }
    );
  };

  const handleDelete = (id: number, name: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Delete "${name}"? This will remove all its sessions and resources.`)) return;
    deleteSkill.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSkillsQueryKey() });
          toast({ title: "Skill deleted" });
        },
      }
    );
  };

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold text-foreground">Skills</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {skills ? `${skills.length} skill${skills.length !== 1 ? "s" : ""} tracked` : "Loading..."}
          </p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Add skill
        </Button>
      </motion.div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : skills?.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <BookOpen className="w-12 h-12 text-muted-foreground/40 mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No skills yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Add your first skill to start tracking your growth.</p>
          <Button onClick={() => setOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Add your first skill
          </Button>
        </motion.div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {skills?.map((skill, i) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={`/skills/${skill.id}`}
                  className="group block bg-card border border-card-border rounded-xl p-5 hover:border-primary/30 hover:shadow-sm transition-all duration-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: skill.color + "22" }}>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: skill.color }} />
                    </div>
                    <button
                      onClick={(e) => handleDelete(skill.id, skill.name, e)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="font-semibold text-foreground mb-1 truncate">{skill.name}</h3>
                  {skill.description && (
                    <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{skill.description}</p>
                  )}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">
                      {skill.level}
                    </span>
                    <span className="text-xs text-muted-foreground">{skill.category}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{formatMinutes(skill.totalMinutes)} logged</span>
                    <div className="flex items-center gap-1 text-primary group-hover:gap-1.5 transition-all">
                      <span>{skill.sessionCount} sessions</span>
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add skill dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a new skill</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Skill name</Label>
              <Input id="name" placeholder="e.g. React, Piano, Spanish..." {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <Input id="category" placeholder="e.g. Programming, Music, Language..." {...register("category")} />
              {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Level</Label>
              <Select defaultValue="beginner" onValueChange={(v) => setValue("level", v as "beginner" | "intermediate" | "advanced")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea id="description" placeholder="What are you learning?" rows={2} {...register("description")} />
            </div>
            <div className="space-y-1.5">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className="w-7 h-7 rounded-full border-2 transition-all"
                    style={{
                      backgroundColor: c,
                      borderColor: selectedColor === c ? c : "transparent",
                      outline: selectedColor === c ? `3px solid ${c}40` : "none",
                    }}
                  />
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createSkill.isPending}>
                {createSkill.isPending ? "Adding..." : "Add skill"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
