import React, { useMemo, useState } from "react";
import {
  Award,
  CalendarCheck2,
  Coins,
  Film,
  Flame,
  Gamepad2,
  Gift,
  Lock,
  Mic,
  Pencil,
  Plus,
  Popcorn,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Trophy,
  Tv,
  Undo2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { BADGE_DEFINITIONS } from "../../defaults";
import type { RewardItem } from "../../types";
import { calculateTotals, formatMinutesLabel } from "../../utils/metrics";
import { Drawer } from "../ui/Drawer";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Mic,
  Tv,
  Gamepad2,
  Film,
  Popcorn,
  Gift,
  Sparkles,
  Shield,
  ShieldCheck,
  Flame,
  CalendarCheck2,
  Trophy,
  Award,
};

const ICON_CHOICES = ["Gift", "Tv", "Film", "Gamepad2", "Mic", "Popcorn", "Sparkles"];

export function ShopView() {
  const {
    data,
    addReward,
    updateReward,
    deleteReward,
    redeemReward,
    deleteRedemption,
  } = useApp();

  const totals = useMemo(() => calculateTotals(data), [data]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<RewardItem | null>(null);
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState(40);
  const [icon, setIcon] = useState("Gift");
  const [description, setDescription] = useState("");

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setCost(40);
    setIcon("Gift");
    setDescription("");
    setDrawerOpen(true);
  };

  const openEdit = (r: RewardItem) => {
    setEditing(r);
    setTitle(r.title);
    setCost(r.cost);
    setIcon(r.icon);
    setDescription(r.description ?? "");
    setDrawerOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      cost: Math.max(1, Math.round(cost)),
      icon,
      description: description.trim() || undefined,
    };
    if (editing) updateReward(editing.id, payload);
    else addReward(payload);
    setDrawerOpen(false);
  };

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-4">
      {/* Rank & Balance Hero Strip */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl border-2 font-mono font-extrabold"
            style={{
              borderColor: totals.currentRank.color,
              backgroundColor: `${totals.currentRank.color}18`,
              color: totals.currentRank.color,
            }}
          >
            <span className="text-xl leading-none">{totals.currentRank.rank}</span>
            <span className="mt-0.5 text-[8px] tracking-widest opacity-80">RANK</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-ink">{totals.currentRank.label}</h1>
              <span className="font-mono text-xs text-muted">{totals.totalXp} XP total</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="h-2 w-48 overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${totals.rankProgressPercent}%`,
                    backgroundColor: totals.currentRank.color,
                  }}
                />
              </div>
              <span className="font-mono text-[10px] text-muted">
                {totals.nextRank
                  ? `${totals.nextRank.minXp - totals.totalXp} XP → ${totals.nextRank.label}`
                  : "MAX RANK"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted">
              {formatMinutesLabel(totals.totalFocusMinutes)} total focus ·{" "}
              {totals.totalCompletedTasks} tasks completed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-xl border border-accent/40 bg-accent/12 px-4 py-2.5 text-right">
            <div className="flex items-center justify-end gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
              <Coins className="h-3.5 w-3.5" />
              <span>Available Balance</span>
            </div>
            <div className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-ink">
              {totals.spendableCredits} <span className="text-xs text-accent">CR</span>
            </div>
          </div>

          <button
            type="button"
            onClick={openNew}
            className="flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-canvas transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            <span>Add Reward</span>
          </button>
        </div>
      </section>

      {/* Reward Shop Grid */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className="surface-card rounded-2xl p-5 lg:col-span-8">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-bold text-ink">Real-Life Reward Shop</h2>
          </div>
          <p className="mt-0.5 text-[11px] text-muted">
            Convert consistency into guilt-free leisure. Add, edit, reprice, or delete any item.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {data.rewards.map((reward) => {
              const Icon = ICON_MAP[reward.icon] ?? Gift;
              const affordable = totals.spendableCredits >= reward.cost;
              const progressPct = Math.min(
                100,
                Math.round((totals.spendableCredits / Math.max(1, reward.cost)) * 100)
              );
              return (
                <div
                  key={reward.id}
                  className="group flex flex-col justify-between rounded-2xl border border-borderline/80 bg-elevated/40 p-4 transition hover:border-borderline"
                  style={
                    affordable ? { borderColor: "rgb(var(--accent) / 0.45)" } : undefined
                  }
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => openEdit(reward)}
                          className="rounded-lg p-1 text-muted hover:bg-card hover:text-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReward(reward.id)}
                          className="rounded-lg p-1 text-muted hover:bg-danger/15 hover:text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-ink">{reward.title}</h3>
                    {reward.description && (
                      <p className="mt-1 text-[11px] text-muted">{reward.description}</p>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-muted">
                      <span>{affordable ? "Ready to redeem" : `${reward.cost - totals.spendableCredits} CR needed`}</span>
                      <span className="font-bold text-accent">{reward.cost} CR</span>
                    </div>
                    <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-card">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${progressPct}%`,
                          backgroundColor: affordable
                            ? "rgb(var(--success))"
                            : "rgb(var(--accent))",
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => redeemReward(reward.id, totals.spendableCredits, e)}
                      disabled={!affordable}
                      className={`w-full rounded-xl py-2 text-xs font-semibold transition ${
                        affordable
                          ? "bg-accent text-canvas hover:brightness-105"
                          : "cursor-not-allowed border border-borderline bg-card/60 text-muted"
                      }`}
                    >
                      {affordable ? `Redeem for ${reward.cost} CR` : "Locked — Keep Grinding"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Redemption Ledger */}
        <section className="surface-card flex flex-col rounded-2xl p-5 lg:col-span-4">
          <h2 className="text-sm font-bold text-ink">Redemption Ledger</h2>
          <p className="mt-0.5 text-[11px] text-muted">
            {totals.spentCredits} CR spent across {data.redemptions.length} redemptions
          </p>
          <div className="mt-3.5 flex max-h-[380px] flex-col gap-2 overflow-y-auto pr-1">
            {data.redemptions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-borderline p-5 text-center text-xs text-muted">
                No redemptions yet. Earn credits and claim something guilt-free!
              </p>
            ) : (
              data.redemptions.map((entry) => (
                <div
                  key={entry.id}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-borderline/75 bg-elevated/35 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-ink">
                      {entry.rewardTitle}
                    </div>
                    <div className="font-mono text-[10px] text-muted">
                      {entry.dateKey} · -{entry.cost} CR
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteRedemption(entry.id)}
                    className="rounded-lg p-1.5 text-muted opacity-0 transition hover:bg-card hover:text-ink group-hover:opacity-100"
                    title="Refund / remove entry"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Unlockable Milestone Badges */}
      <section className="surface-card rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-bold text-ink">Milestone Badges</h2>
        </div>
        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlockedAt = data.unlockedBadges[badge.id];
            const Icon = ICON_MAP[badge.icon] ?? Award;
            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                  unlockedAt
                    ? "border-accent/40 bg-elevated/55"
                    : "border-borderline/60 bg-elevated/20 opacity-60"
                }`}
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={
                    unlockedAt
                      ? { backgroundColor: `${badge.color}22`, color: badge.color }
                      : { backgroundColor: "rgba(148,163,184,0.12)", color: "#95A0B3" }
                  }
                >
                  {unlockedAt ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-ink">{badge.title}</div>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">
                    {badge.description}
                  </p>
                  {unlockedAt && (
                    <span className="mt-1 block font-mono text-[9px] text-success">
                      Unlocked {new Date(unlockedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reward Editor Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Reward" : "New Shop Reward"}
        subtitle="Price your rewards however motivates you best."
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Reward Name</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 1 Episode of One Piece"
              required
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-sm text-ink outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Cost (Credits)</span>
            <input
              type="number"
              min={1}
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 font-mono text-sm text-ink outline-none focus:border-accent"
            />
          </label>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-muted">Icon</span>
            <div className="flex flex-wrap gap-2">
              {ICON_CHOICES.map((ic) => {
                const Ico = ICON_MAP[ic] ?? Gift;
                return (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setIcon(ic)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                      icon === ic
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-borderline bg-elevated/50 text-muted hover:text-ink"
                    }`}
                  >
                    <Ico className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Description (optional)</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="rounded-xl border border-borderline bg-elevated px-3 py-2 text-xs text-ink outline-none focus:border-accent"
            />
          </label>
          <button
            type="submit"
            className="rounded-xl bg-accent py-2.5 text-xs font-semibold text-canvas transition hover:brightness-105"
          >
            {editing ? "Save Reward" : "Create Reward"}
          </button>
        </form>
      </Drawer>
    </div>
  );
}
