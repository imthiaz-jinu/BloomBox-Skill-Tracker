import { useState } from "react";
import { useRoute, Link } from "wouter";
import {
  useGetSkill, useListSkillSessions, useListSkillResources, useGetScratchpad, useUpsertScratchpad,
  useCreateSession, useDeleteSession, useCreateResource, useDeleteResource,
  getGetSkillQueryKey, getListSkillSessionsQueryKey, getListSkillResourcesQueryKey, getGetScratchpadQueryKey,
  getGetDashboardSummaryQueryKey, getGetActivityFeedQueryKey, getListSessionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, Trash2, Link2, FileText, StickyNote, Clock, Star, BookMarked } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Slider } from "@/components/ui/slider";
import { sanitizeUrl, sanitizeText, isUrlSafeForZod } from "@/lib/sanitize";

const sessionSchema = z.object({
  durationMinutes: z.coerce.number().min(1),
  selfRating: z.number().min(1).max(10),
  notes: z.string().optional(),
  date: z.string().min(1),
});

const resourceSchema = z.object({
  title: z.string().min(1, "Title required"),
  type: z.enum(["link", "note", "pdf"]),
  // Reject javascript:, data:, and other non-http schemes at validation time
  url: z.string().optional().refine(isUrlSafeForZod, {
    message: "URL must start with https:// or http://",
  }),
  content: z.string().optional(),
});

type SessionForm = z.infer<typeof sessionSchema>;
type ResourceForm = z.infer<typeof resourceSchema>;

function formatMinutes(m: number) {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}

const RESOURCE_ICONS: Record<string, React.ElementType> = {
  link: Link2,
  note: FileText,
  pdf: BookMarked,
};

export default function SkillDetail() {
  const [, params] = useRoute("/skills/:id");
  const id = parseInt(params?.id ?? "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: skill, isLoading } = useGetSkill(id, { query: { enabled: !!id, queryKey: getGetSkillQueryKey(id) } });
  const { data: sessions } = useListSkillSessions(id, { query: { enabled: !!id, queryKey: getListSkillSessionsQueryKey(id) } });
  const { data: resources } = useListSkillResources(id, { query: { enabled: !!id, queryKey: getListSkillResourcesQueryKey(id) } });
  const { data: scratchpad } = useGetScratchpad(id, { query: { enabled: !!id, queryKey: getGetScratchpadQueryKey(id) } });
  const upsertScratchpad = useUpsertScratchpad();
  const createSession = useCreateSession();
  const deleteSession = useDeleteSession();
  const createResource = useCreateResource();
  const deleteResource = useDeleteResource();

  const [sessionOpen, setSessionOpen] = useState(false);
  const [resourceOpen, setResourceOpen] = useState(false);
  const [padContent, setPadContent] = useState<string | null>(null);
  const [padSaving, setPadSaving] = useState(false);
  const [rating, setRating] = useState(7);

  const sessionForm = useForm<SessionForm>({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      selfRating: 7,
      durationMinutes: 30,
    },
  });

  const resourceForm = useForm<ResourceForm>({
    resolver: zodResolver(resourceSchema),
    defaultValues: { type: "link" },
  });

  const onAddSession = (values: SessionForm) => {
    createSession.mutate(
      { data: { ...values, skillId: id, selfRating: rating } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSkillSessionsQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getGetSkillQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetActivityFeedQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
          toast({ title: "Session logged" });
          setSessionOpen(false);
          sessionForm.reset({ date: new Date().toISOString().split("T")[0], durationMinutes: 30, selfRating: 7 });
          setRating(7);
        },
        onError: () => toast({ title: "Error", description: "Could not log session.", variant: "destructive" }),
      }
    );
  };

  const onAddResource = (values: ResourceForm) => {
    createResource.mutate(
      { data: { ...values, skillId: id } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSkillResourcesQueryKey(id) });
          toast({ title: "Resource added" });
          setResourceOpen(false);
          resourceForm.reset({ type: "link" });
        },
        onError: () => toast({ title: "Error", description: "Could not add resource.", variant: "destructive" }),
      }
    );
  };

  const savePad = () => {
    if (padContent === null) return;
    setPadSaving(true);
    upsertScratchpad.mutate(
      { id, data: { content: padContent } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetScratchpadQueryKey(id) });
          setPadSaving(false);
          toast({ title: "Saved" });
        },
        onError: () => { setPadSaving(false); toast({ title: "Error", variant: "destructive" }); },
      }
    );
  };

  if (isLoading) {
    return <div className="px-6 py-8"><div className="h-8 w-48 bg-muted animate-pulse rounded" /></div>;
  }

  if (!skill) {
    return (
      <div className="px-6 py-8 text-center">
        <p className="text-muted-foreground">Skill not found.</p>
        <Link href="/skills" className="text-primary text-sm underline mt-2 inline-block">Back to skills</Link>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <Link href="/skills" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to skills
        </Link>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: skill.color + "22" }}>
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: skill.color }} />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-foreground">{skill.name}</h2>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">{skill.level}</span>
              <span className="text-sm text-muted-foreground">{skill.category}</span>
            </div>
            {skill.description && <p className="text-sm text-muted-foreground mt-2">{skill.description}</p>}
          </div>
          <div className="text-right flex-shrink-0">
            <div className="flex items-center gap-4 text-sm">
              <div className="text-center">
                <p className="text-xl font-bold text-foreground">{formatMinutes(skill.totalMinutes)}</p>
                <p className="text-xs text-muted-foreground">total time</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-foreground">{skill.sessionCount}</p>
                <p className="text-xs text-muted-foreground">sessions</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="sessions">
        <TabsList className="mb-4">
          <TabsTrigger value="sessions" className="gap-2">
            <Clock className="w-3.5 h-3.5" /> Sessions
          </TabsTrigger>
          <TabsTrigger value="resources" className="gap-2">
            <BookMarked className="w-3.5 h-3.5" /> Resources
          </TabsTrigger>
          <TabsTrigger value="scratch" className="gap-2">
            <StickyNote className="w-3.5 h-3.5" /> Scratchpad
          </TabsTrigger>
        </TabsList>

        {/* Sessions tab */}
        <TabsContent value="sessions">
          <div className="flex justify-end mb-4">
            <Button size="sm" onClick={() => setSessionOpen(true)} className="gap-2">
              <Plus className="w-3.5 h-3.5" /> Log session
            </Button>
          </div>
          {sessions?.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground text-sm">No sessions logged yet.</div>
          ) : (
            <div className="space-y-3">
              {sessions?.map((session, i) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="group flex items-start gap-4 bg-card border border-card-border rounded-xl p-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-medium text-foreground flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-muted-foreground" /> {formatMinutes(session.durationMinutes)}
                      </span>
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400" /> {session.selfRating}/10
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto">{session.date}</span>
                    </div>
                    {session.notes && <p className="text-sm text-muted-foreground line-clamp-2">{session.notes}</p>}
                  </div>
                  <button
                    onClick={() => {
                      deleteSession.mutate({ id: session.id }, {
                        onSuccess: () => {
                          queryClient.invalidateQueries({ queryKey: getListSkillSessionsQueryKey(id) });
                          queryClient.invalidateQueries({ queryKey: getGetSkillQueryKey(id) });
                          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
                          queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
                          toast({ title: "Session deleted" });
                        },
                      });
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Resources tab */}
        <TabsContent value="resources">
          <div className="flex justify-end mb-4">
            <Button size="sm" onClick={() => setResourceOpen(true)} className="gap-2">
              <Plus className="w-3.5 h-3.5" /> Add resource
            </Button>
          </div>
          {resources?.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground text-sm">No resources saved yet.</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {resources?.map((resource, i) => {
                const Icon = RESOURCE_ICONS[resource.type] ?? FileText;
                return (
                  <motion.div
                    key={resource.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="group bg-card border border-card-border rounded-xl p-4 flex gap-3"
                  >
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      {resource.url && sanitizeUrl(resource.url) ? (
                        // sanitizeUrl returns "" for javascript:/data: URIs — second line of
                        // defense after the Zod schema refinement that guards the write path.
                        <a href={sanitizeUrl(resource.url)} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline truncate block">
                          {resource.title}
                        </a>
                      ) : (
                        <p className="text-sm font-medium text-foreground truncate">{resource.title}</p>
                      )}
                      {resource.content && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{resource.content}</p>}
                      <span className="text-xs text-muted-foreground capitalize mt-1 inline-block">{resource.type}</span>
                    </div>
                    <button
                      onClick={() => {
                        deleteResource.mutate({ id: resource.id }, {
                          onSuccess: () => {
                            queryClient.invalidateQueries({ queryKey: getListSkillResourcesQueryKey(id) });
                            toast({ title: "Resource deleted" });
                          },
                        });
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all self-start"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Scratchpad tab */}
        <TabsContent value="scratch">
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">A quick-capture space for thoughts, ideas, and rough notes.</p>
            <textarea
              className="w-full h-64 bg-card border border-card-border rounded-xl p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all font-mono"
              placeholder="Jot down anything here — ideas, key concepts, rough code snippets..."
              value={padContent ?? scratchpad?.content ?? ""}
              onChange={(e) => setPadContent(e.target.value)}
            />
            <div className="flex justify-end">
              <Button size="sm" onClick={savePad} disabled={padSaving || padContent === null}>
                {padSaving ? "Saving..." : "Save notes"}
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Log session dialog */}
      <Dialog open={sessionOpen} onOpenChange={setSessionOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Log a session for {skill.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={sessionForm.handleSubmit(onAddSession)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input id="duration" type="number" min={1} {...sessionForm.register("durationMinutes")} />
                {sessionForm.formState.errors.durationMinutes && (
                  <p className="text-xs text-destructive">{sessionForm.formState.errors.durationMinutes.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" {...sessionForm.register("date")} />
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
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Rough</span>
                <span>Excellent</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" placeholder="What did you work on?" rows={3} {...sessionForm.register("notes")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSessionOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createSession.isPending}>
                {createSession.isPending ? "Saving..." : "Log session"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add resource dialog */}
      <Dialog open={resourceOpen} onOpenChange={setResourceOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add a resource</DialogTitle>
          </DialogHeader>
          <form onSubmit={resourceForm.handleSubmit(onAddResource)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select defaultValue="link" onValueChange={(v) => resourceForm.setValue("type", v as "link" | "note" | "pdf")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="link">Link</SelectItem>
                  <SelectItem value="note">Note</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rtitle">Title</Label>
              <Input id="rtitle" placeholder="e.g. MDN Web Docs, My study notes..." {...resourceForm.register("title")} />
              {resourceForm.formState.errors.title && (
                <p className="text-xs text-destructive">{resourceForm.formState.errors.title.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="url">URL (optional)</Label>
              <Input id="url" type="url" placeholder="https://..." {...resourceForm.register("url")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rcontent">Notes (optional)</Label>
              <Textarea id="rcontent" placeholder="What's useful about this?" rows={2} {...resourceForm.register("content")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setResourceOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createResource.isPending}>
                {createResource.isPending ? "Saving..." : "Add resource"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
