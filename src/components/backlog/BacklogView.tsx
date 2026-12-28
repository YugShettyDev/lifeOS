import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Minus,
  Pencil,
  Plus,
  Swords,
  Trash2,
  Trophy,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { Project } from "../../types";
import { Drawer } from "../ui/Drawer";
import { ColorPicker } from "../ui/ColorPicker";

export function BacklogView() {
  const {
    data,
    addProject,
    updateProject,
    deleteProject,
    addProjectStep,
    deleteProjectStep,
    adjustStepUnits,
    claimProjectReward,
    pullStepToToday,
    resolvedColors,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [color, setColor] = useState(resolvedColors.clay);
  const [rewardXp, setRewardXp] = useState(200);
  const [rewardCredits, setRewardCredits] = useState(100);

  // Add step inline modal state
  const [stepModalProjectId, setStepModalProjectId] = useState<string | null>(null);
  const [stepTitle, setStepTitle] = useState("");
  const [stepUnits, setStepUnits] = useState(5);
  const [stepUnitLabel, setStepUnitLabel] = useState("unit");

  const openNewProject = () => {
    setEditing(null);
    setTitle("");
    setDescription("");
    setCategoryId(data.categories[0]?.id ?? "");
    setColor(resolvedColors.clay);
    setRewardXp(220);
    setRewardCredits(100);
    setDrawerOpen(true);
  };

  const openEditProject = (p: Project) => {
    setEditing(p);
    setTitle(p.title);
    setDescription(p.description);
    setCategoryId(p.categoryId);
    setColor(p.color);
    setRewardXp(p.rewardXp);
    setRewardCredits(p.rewardCredits);
    setDrawerOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) {
      updateProject(editing.id, {
        title: title.trim(),
        description: description.trim(),
        categoryId,
        color,
        rewardXp: Math.max(0, Math.round(rewardXp)),
        rewardCredits: Math.max(0, Math.round(rewardCredits)),
      });
    } else {
      addProject({
        title: title.trim(),
        description: description.trim(),
        categoryId,
        color,
        rewardXp: Math.max(0, Math.round(rewardXp)),
        rewardCredits: Math.max(0, Math.round(rewardCredits)),
        steps: [],
      });
    }
    setDrawerOpen(false);
  };

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepModalProjectId || !stepTitle.trim()) return;
    addProjectStep(stepModalProjectId, {
      title: stepTitle.trim(),
      unitsTotal: Math.max(1, Math.round(stepUnits)),
      unitsDone: 0,
      unitLabel: stepUnitLabel.trim() || "unit",
    });
    setStepTitle("");
    setStepUnits(5);
    setStepModalProjectId(null);
  };

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-4">
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clay/15 text-clay">
            <Swords className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-ink">
              Backlog Vault — Boss Fights
            </h1>
            <p className="text-xs text-muted">
              Park large multi-step projects here so Today stays focused. Pull one chunk at a time.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openNewProject}
          className="flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-canvas transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          <span>New Boss Fight</span>
        </button>
      </div>

      {data.projects.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <Swords className="mx-auto h-8 w-8 text-muted/60" />
          <p className="mt-3 text-sm font-medium text-ink">No active Boss Fight projects yet.</p>
          <p className="mt-1 text-xs text-muted">
            Add a finite backlog (exams, capstone, course, side project) and break it into blocks.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.projects.map((proj) => {
            const totalUnits = proj.steps.reduce((s, st) => s + st.unitsTotal, 0);
            const doneUnits = proj.steps.reduce((s, st) => s + st.unitsDone, 0);
            const pct = totalUnits === 0 ? 0 : Math.round((doneUnits / totalUnits) * 100);
            const allCleared = proj.steps.length > 0 && doneUnits >= totalUnits;
            const cat = data.categories.find((c) => c.id === proj.categoryId);

            return (
              <section
                key={proj.id}
                className="surface-card relative flex flex-col overflow-hidden rounded-2xl p-5"
              >
                <span
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ backgroundColor: proj.color }}
                />

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-ink">{proj.title}</h2>
                      {cat && (
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: `${cat.color}20`,
                            color: cat.color,
                          }}
                        >
                          {cat.name}
                        </span>
                      )}
                    </div>
                    {proj.description && (
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {proj.description}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditProject(proj)}
                      className="rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink"
                      title="Edit project"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProject(proj.id)}
                      className="rounded-lg p-1.5 text-muted hover:bg-danger/15 hover:text-danger"
                      title="Delete project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Overall progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold" style={{ color: proj.color }}>
                      {pct}% Cleared ({doneUnits}/{totalUnits} units)
                    </span>
                    <span className="font-mono text-[11px] text-muted">
                      Reward: +{proj.rewardXp} XP · +{proj.rewardCredits} CR
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-elevated">
                    <motion.div
                      initial={false}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: proj.color }}
                    />
                  </div>
                </div>

                {/* Steps with unit block grids */}
                <div className="mt-4 flex flex-col gap-2.5">
                  {proj.steps.map((step) => {
                    const stepDone = step.unitsDone >= step.unitsTotal;
                    return (
                      <div
                        key={step.id}
                        className="rounded-xl border border-borderline/80 bg-elevated/40 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div
                              className={`truncate text-xs font-semibold ${
                                stepDone ? "text-success line-through" : "text-ink"
                              }`}
                            >
                              {step.title}
                            </div>
                            <span className="font-mono text-[10px] text-muted">
                              {step.unitsDone}/{step.unitsTotal} {step.unitLabel}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            {!stepDone && (
                              <button
                                type="button"
                                onClick={() => pullStepToToday(proj.id, step.id)}
                                className="flex items-center gap-1 rounded-lg bg-card px-2 py-1 text-[10px] font-semibold text-accent transition hover:bg-accent hover:text-canvas"
                                title="Pull 1 chunk into Today"
                              >
                                <span>To Today</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => adjustStepUnits(proj.id, step.id, -1)}
                              className="flex h-6 w-6 items-center justify-center rounded-md border border-borderline bg-card text-muted hover:text-ink"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => adjustStepUnits(proj.id, step.id, 1)}
                              className="flex h-6 w-6 items-center justify-center rounded-md text-canvas hover:brightness-110"
                              style={{ backgroundColor: proj.color }}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProjectStep(proj.id, step.id)}
                              className="rounded-md p-1 text-muted hover:bg-danger/15 hover:text-danger"
                              title="Remove step"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {/* Unit blocks */}
                        <div className="mt-2 flex flex-wrap gap-1">
                          {Array.from({ length: Math.min(30, step.unitsTotal) }, (_, i) => (
                            <span
                              key={i}
                              className="h-3.5 w-6 rounded-[4px] border border-white/5 transition-colors"
                              style={{
                                backgroundColor:
                                  i < step.unitsDone ? proj.color : "rgba(148,163,184,0.14)",
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-borderline/70 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStepModalProjectId(proj.id);
                      setStepTitle("");
                      setStepUnits(4);
                      setStepUnitLabel("unit");
                    }}
                    className="flex items-center gap-1 rounded-lg border border-dashed border-borderline px-2.5 py-1.5 text-[11px] font-medium text-muted hover:border-accent hover:text-accent"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Step</span>
                  </button>

                  {allCleared && !proj.rewardClaimed && (
                    <button
                      type="button"
                      onClick={(e) => claimProjectReward(proj.id, e)}
                      className="flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-1.5 text-xs font-bold text-canvas shadow-glow transition hover:brightness-105"
                    >
                      <Trophy className="h-3.5 w-3.5" />
                      <span>Claim +{proj.rewardXp} XP / +{proj.rewardCredits} CR</span>
                    </button>
                  )}

                  {proj.rewardClaimed && (
                    <span className="flex items-center gap-1 rounded-lg bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success">
                      <Trophy className="h-3 w-3" />
                      <span>Milestone Claimed</span>
                    </span>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Project Editor Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Boss Fight Project" : "New Boss Fight Project"}
        subtitle="Break big finite goals into steps with milestone XP/CR payouts."
      >
        <form onSubmit={handleSaveProject} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Project Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ship Personal Compiler"
              required
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-sm text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-xs text-ink outline-none focus:border-accent"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Category</span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-xs text-ink outline-none focus:border-accent"
              >
                <option value="">None</option>
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-col justify-end">
              <ColorPicker value={color} onChange={setColor} label="Accent" compact />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Milestone XP</span>
              <input
                type="number"
                min={0}
                value={rewardXp}
                onChange={(e) => setRewardXp(Number(e.target.value))}
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Milestone Credits</span>
              <input
                type="number"
                min={0}
                value={rewardCredits}
                onChange={(e) => setRewardCredits(Number(e.target.value))}
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-accent py-2.5 text-xs font-semibold text-canvas transition hover:brightness-105"
          >
            {editing ? "Save Project" : "Create Project"}
          </button>
        </form>
      </Drawer>

      {/* Add Step Drawer */}
      <Drawer
        open={!!stepModalProjectId}
        onClose={() => setStepModalProjectId(null)}
        title="Add Project Step"
        subtitle="Each step tracks finite unit blocks you can tick off or pull into Today."
      >
        <form onSubmit={handleAddStep} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Step Title</span>
            <input
              value={stepTitle}
              onChange={(e) => setStepTitle(e.target.value)}
              placeholder="e.g. Calculus Problem Sets"
              autoFocus
              required
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-sm text-ink outline-none focus:border-accent"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Total Units</span>
              <input
                type="number"
                min={1}
                max={100}
                value={stepUnits}
                onChange={(e) => setStepUnits(Number(e.target.value))}
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Unit Label</span>
              <input
                value={stepUnitLabel}
                onChange={(e) => setStepUnitLabel(e.target.value)}
                placeholder="ch, set, lab, page"
                className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-xs text-ink outline-none focus:border-accent"
              />
            </label>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-accent py-2.5 text-xs font-semibold text-canvas transition hover:brightness-105"
          >
            Add Step
          </button>
        </form>
      </Drawer>
    </div>
  );
}
