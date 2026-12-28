import React from "react";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Drawer } from "../ui/Drawer";

export function PullFromBacklog() {
  const {
    data,
    pullBacklogOpen,
    setPullBacklogOpen,
    pullStepToToday,
    setActiveView,
  } = useApp();

  return (
    <Drawer
      open={pullBacklogOpen}
      onClose={() => setPullBacklogOpen(false)}
      title="Pull from Backlog Vault"
      subtitle="Grab one manageable chunk into Today without drowning your cockpit in the full backlog."
      footer={
        <button
          type="button"
          onClick={() => {
            setPullBacklogOpen(false);
            setActiveView("backlog");
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-borderline bg-card py-2 text-xs font-medium text-ink transition hover:border-accent/50"
        >
          <FolderKanban className="h-3.5 w-3.5 text-clay" />
          <span>Open Full Backlog Vault</span>
        </button>
      }
    >
      {data.projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-borderline p-6 text-center text-xs text-muted">
          Your Backlog Vault is empty. Create a Boss Fight project in the Backlog view first.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {data.projects.map((proj) => {
            const openSteps = proj.steps.filter((s) => s.unitsDone < s.unitsTotal);
            return (
              <div
                key={proj.id}
                className="rounded-xl border border-borderline bg-elevated/40 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: proj.color }}
                  />
                  <h3 className="text-xs font-bold text-ink">{proj.title}</h3>
                </div>

                {openSteps.length === 0 ? (
                  <p className="mt-2 text-[11px] text-success">
                    All steps completed for this project!
                  </p>
                ) : (
                  <div className="mt-2.5 flex flex-col gap-2">
                    {openSteps.map((step) => {
                      const left = step.unitsTotal - step.unitsDone;
                      return (
                        <div
                          key={step.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-borderline/70 bg-card/80 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-ink">
                              {step.title}
                            </div>
                            <div className="font-mono text-[10px] text-muted">
                              {step.unitsDone}/{step.unitsTotal} {step.unitLabel} · {left} remaining
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => pullStepToToday(proj.id, step.id)}
                            className="flex shrink-0 items-center gap-1 rounded-lg bg-accent/15 px-2.5 py-1 text-[11px] font-semibold text-accent transition hover:bg-accent hover:text-canvas"
                          >
                            <span>Pull</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Drawer>
  );
}
