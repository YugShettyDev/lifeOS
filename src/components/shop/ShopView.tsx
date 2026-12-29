import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  Check,
  Coins,
  Film,
  Flame,
  Gamepad2,
  Gift,
  Mic,
  Pencil,
  Plus,
  Popcorn,
  ShoppingBag,
  Sparkles,
  Trash2,
  Trophy,
  Tv,
  Undo2,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import { MILESTONE_DEFINITIONS, RARITY_META } from "../../defaults";
import type {
  ArtifactShape,
  MilestoneCategory,
  MilestoneRarity,
  RewardItem,
} from "../../types";
import {
  calculateTotals,
  formatMinutesLabel,
  getMilestoneProgressList,
} from "../../utils/metrics";
import { ArtifactEmblem } from "../ui/ArtifactEmblem";
import { ColorPicker } from "../ui/ColorPicker";
import { Drawer } from "../ui/Drawer";

type ShopTab = "shop" | "milestones" | "ledger";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Mic,
  Tv,
  Gamepad2,
  Film,
  Popcorn,
  Gift,
  Sparkles,
  Flame,
  Trophy,
  Award,
};

const ICON_CHOICES = ["Gift", "Tv", "Film", "Gamepad2", "Mic", "Popcorn", "Sparkles"];

const ARTIFACT_SHAPES: ArtifactShape[] = [
  "shield",
  "crown",
  "monolith",
  "sun",
  "compass",
  "hourglass",
  "prism",
  "astrolabe",
  "ring",
  "lattice",
  "tile",
  "quill",
  "crest",
  "key",
  "lantern",
  "seal",
];

const CATEGORY_TABS: Array<{ id: "all" | MilestoneCategory; label: string }> = [
  { id: "all", label: "All" },
  { id: "discipline", label: "Discipline" },
  { id: "focus", label: "Focus" },
  { id: "consistency", label: "Consistency" },
  { id: "execution", label: "Execution" },
  { id: "vault", label: "Vault" },
  { id: "custom", label: "Custom" },
];

export function ShopView() {
  const {
    data,
    todayKey,
    addReward,
    updateReward,
    deleteReward,
    redeemReward,
    deleteRedemption,
    claimMilestoneReward,
    claimAllReadyMilestones,
    equipArtifact,
    addCustomMilestone,
    toggleCustomMilestoneComplete,
    deleteCustomMilestone,
    resolvedColors,
  } = useApp();

  const [activeTab, setActiveTab] = useState<ShopTab>("shop");
  const [catFilter, setCatFilter] = useState<"all" | MilestoneCategory>("all");
  const [rarityFilter, setRarityFilter] = useState<"all" | MilestoneRarity>("all");

  // Reward editor
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<RewardItem | null>(null);
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState(40);
  const [icon, setIcon] = useState("Gift");
  const [description, setDescription] = useState("");

  // Custom milestone drawer
  const [cmDrawerOpen, setCmDrawerOpen] = useState(false);
  const [cmTitle, setCmTitle] = useState("");
  const [cmDesc, setCmDesc] = useState("");
  const [cmRarity, setCmRarity] = useState<MilestoneRarity>("rare");
  const [cmArtifactName, setCmArtifactName] = useState("Personal Relic");
  const [cmShape, setCmShape] = useState<ArtifactShape>("prism");
  const [cmColor, setCmColor] = useState(resolvedColors.accent);
  const [cmXp, setCmXp] = useState(250);
  const [cmCr, setCmCr] = useState(120);

  const totals = useMemo(() => calculateTotals(data), [data]);
  const milestoneList = useMemo(
    () => getMilestoneProgressList(data, todayKey),
    [data, todayKey]
  );

  const customMilestones = data.customMilestones ?? [];
  const unclaimedCount = milestoneList.filter((m) => m.unlocked && !m.claimed).length;
  const unlockedCount =
    milestoneList.filter((m) => m.unlocked).length +
    customMilestones.filter((c) => !!c.completedAt).length;
  const totalCount = MILESTONE_DEFINITIONS.length + customMilestones.length;

  const equippedArtifact = useMemo(() => {
    const id = data.equippedArtifactId;
    if (!id) return null;
    const builtIn = MILESTONE_DEFINITIONS.find((m) => m.id === id);
    if (builtIn) {
      return {
        name: builtIn.artifactName,
        shape: builtIn.artifactShape,
        color: builtIn.color,
        rarity: builtIn.rarity,
      };
    }
    const custom = customMilestones.find((c) => c.id === id);
    if (custom) {
      return {
        name: custom.artifactName,
        shape: custom.artifactShape,
        color: custom.color,
        rarity: custom.rarity,
      };
    }
    return null;
  }, [data.equippedArtifactId, customMilestones]);

  const filteredBuiltIn = useMemo(
    () =>
      milestoneList.filter((m) => {
        if (catFilter === "custom") return false;
        if (catFilter !== "all" && m.def.category !== catFilter) return false;
        if (rarityFilter !== "all" && m.def.rarity !== rarityFilter) return false;
        return true;
      }),
    [milestoneList, catFilter, rarityFilter]
  );

  const filteredCustom = useMemo(
    () =>
      customMilestones.filter((c) => {
        if (catFilter !== "all" && catFilter !== "custom") return false;
        if (rarityFilter !== "all" && c.rarity !== rarityFilter) return false;
        return true;
      }),
    [customMilestones, catFilter, rarityFilter]
  );

  const openNewReward = () => {
    setEditing(null);
    setTitle("");
    setCost(40);
    setIcon("Gift");
    setDescription("");
    setDrawerOpen(true);
  };

  const openEditReward = (r: RewardItem) => {
    setEditing(r);
    setTitle(r.title);
    setCost(r.cost);
    setIcon(r.icon);
    setDescription(r.description ?? "");
    setDrawerOpen(true);
  };

  const handleSaveReward = (e: React.FormEvent) => {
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

  const handleSaveCustomMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmTitle.trim()) return;
    addCustomMilestone({
      title: cmTitle.trim(),
      description: cmDesc.trim() || "Personal achievement milestone.",
      rarity: cmRarity,
      artifactName: cmArtifactName.trim() || "Custom Relic",
      artifactShape: cmShape,
      color: cmColor,
      rewardXp: Math.max(0, Math.round(cmXp)),
      rewardCredits: Math.max(0, Math.round(cmCr)),
    });
    setCmTitle("");
    setCmDesc("");
    setCmDrawerOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Calm Hero Header: Rank, Equipped Artifact Pedestal & Balance */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-5 rounded-[24px] p-6">
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl font-mono font-extrabold shadow-sm ring-1"
            style={{
              backgroundColor: `${totals.currentRank.color}18`,
              color: totals.currentRank.color,
              borderColor: `${totals.currentRank.color}40`,
            }}
          >
            <span className="text-xl leading-none">{totals.currentRank.rank}</span>
            <span className="mt-0.5 text-[8px] tracking-widest opacity-80">RANK</span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-ink">
                {totals.currentRank.label}
              </h1>
              <span className="font-mono text-xs text-muted">{totals.totalXp} XP</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="h-1.5 w-48 overflow-hidden rounded-full bg-borderline/60">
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
                  : "MAX"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted">
              {formatMinutesLabel(totals.totalFocusMinutes)} focus · {totals.totalCompletedTasks}{" "}
              tasks · {unlockedCount}/{totalCount} relics
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Equipped Artifact Pedestal */}
          {equippedArtifact && (
            <div
              className="flex items-center gap-2.5 rounded-2xl bg-elevated/55 px-3.5 py-2 ring-1"
              style={{ borderColor: `${equippedArtifact.color}45` }}
            >
              <ArtifactEmblem
                shape={equippedArtifact.shape}
                color={equippedArtifact.color}
                size={30}
                glow
              />
              <div className="leading-tight">
                <div className="font-mono text-[9px] font-semibold uppercase tracking-wider text-muted">
                  Equipped Relic
                </div>
                <div className="text-xs font-bold text-ink">{equippedArtifact.name}</div>
              </div>
            </div>
          )}

          {/* CR Balance */}
          <div className="rounded-2xl bg-accent/12 px-4 py-2 text-right ring-1 ring-accent/25">
            <div className="flex items-center justify-end gap-1 text-[10px] font-semibold uppercase tracking-wider text-accent">
              <Coins className="h-3 w-3" />
              <span>Balance</span>
            </div>
            <div className="font-mono text-2xl font-bold leading-tight tabular-nums text-ink">
              {totals.spendableCredits} <span className="text-xs text-accent">CR</span>
            </div>
          </div>
        </div>
      </section>

      {/* Segmented Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full bg-card p-1 shadow-sm ring-1 ring-borderline/50">
          {(
            [
              { id: "shop", label: "Reward Shop", icon: ShoppingBag },
              {
                id: "milestones",
                label: "Milestones & Artifacts",
                icon: Trophy,
                badge: unclaimedCount > 0 ? unclaimedCount : undefined,
              },
              { id: "ledger", label: "Ledger", icon: Undo2 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active ? "text-accent-ink" : "text-muted hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="shop-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="accent-btn absolute inset-0 rounded-full"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{t.label}</span>
                {"badge" in t && t.badge ? (
                  <span
                    className={`relative z-10 rounded-full px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                      active ? "bg-black/20 text-accent-ink" : "bg-accent text-accent-ink"
                    }`}
                  >
                    {t.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "shop" && (
            <button
              type="button"
              onClick={openNewReward}
              className="accent-btn flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition hover:brightness-105"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Reward</span>
            </button>
          )}
          {activeTab === "milestones" && (
            <>
              {unclaimedCount > 0 && (
                <button
                  type="button"
                  onClick={claimAllReadyMilestones}
                  className="accent-btn flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition hover:brightness-105"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Claim All ({unclaimedCount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setCmColor(resolvedColors.accent);
                  setCmDrawerOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-full bg-card px-3.5 py-2 text-xs font-semibold text-ink shadow-sm ring-1 ring-borderline/60 transition hover:ring-accent/45"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Custom Milestone</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* TAB 1: Reward Shop */}
      {activeTab === "shop" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                className="surface-card group flex flex-col justify-between rounded-[22px] p-5 transition hover:-translate-y-0.5"
                style={
                  affordable ? { boxShadow: `0 0 0 1px rgb(var(--accent) / 0.35) inset` } : undefined
                }
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent/12 text-accent">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => openEditReward(reward)}
                        className="rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReward(reward.id)}
                        className="rounded-lg p-1.5 text-muted hover:bg-danger/12 hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <h3 className="mt-3.5 text-[15px] font-semibold tracking-tight text-ink">
                    {reward.title}
                  </h3>
                  {reward.description && (
                    <p className="mt-1 text-xs leading-relaxed text-muted">{reward.description}</p>
                  )}
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-muted">
                    <span>
                      {affordable
                        ? "Ready to claim"
                        : `${reward.cost - totals.spendableCredits} CR to go`}
                    </span>
                    <span className="font-bold text-accent">{reward.cost} CR</span>
                  </div>
                  <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-borderline/55">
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
                    className={`w-full rounded-full py-2 text-xs font-semibold transition ${
                      affordable
                        ? "accent-btn hover:brightness-105"
                        : "cursor-not-allowed bg-elevated/60 text-muted"
                    }`}
                  >
                    {affordable ? `Redeem · ${reward.cost} CR` : "Locked"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Milestones & Collectible Artifacts (28 built-in + unlimited custom!) */}
      {activeTab === "milestones" && (
        <div className="flex flex-col gap-4">
          {/* Category + Rarity Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCatFilter(c.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    catFilter === c.id
                      ? "bg-ink text-canvas"
                      : "bg-card text-muted ring-1 ring-borderline/45 hover:text-ink"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {(["all", "common", "rare", "epic", "mythic"] as const).map((r) => {
                const active = rarityFilter === r;
                const col = r === "all" ? undefined : RARITY_META[r].color;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRarityFilter(r)}
                    className="rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide transition"
                    style={
                      active
                        ? {
                            backgroundColor: col ? `${col}22` : "rgb(var(--bg-elevated))",
                            color: col ?? "rgb(var(--text-primary))",
                          }
                        : { color: "rgb(var(--text-muted))" }
                    }
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Artifact Vault Grid */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Custom Milestones first */}
            {filteredCustom.map((cm) => {
              const rMeta = RARITY_META[cm.rarity];
              const done = !!cm.completedAt;
              const equipped = data.equippedArtifactId === cm.id;
              return (
                <div
                  key={cm.id}
                  className="surface-card group flex flex-col justify-between rounded-[22px] p-4 transition hover:-translate-y-0.5"
                  style={done ? { boxShadow: `0 0 0 1px ${cm.color}45 inset` } : undefined}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl"
                        style={{ backgroundColor: done ? `${cm.color}18` : "rgb(var(--bg-elevated) / 0.65)" }}
                      >
                        <ArtifactEmblem shape={cm.artifactShape} color={cm.color} size={34} locked={!done} glow={done} />
                      </div>
                      <div className="flex items-center gap-1">
                        <span
                          className="rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase"
                          style={{ backgroundColor: `${rMeta.color}20`, color: rMeta.color }}
                        >
                          {rMeta.label} · Custom
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteCustomMilestone(cm.id)}
                          className="rounded-lg p-1 text-muted opacity-0 transition hover:bg-danger/12 hover:text-danger group-hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-ink">{cm.title}</h3>
                    <p className="mt-0.5 text-xs text-muted">{cm.description}</p>
                    <div className="mt-2 font-mono text-[10px] text-muted">
                      Relic: <strong className="text-ink">{cm.artifactName}</strong> · +{cm.rewardCredits} CR · +{cm.rewardXp} XP
                    </div>
                  </div>
                  <div className="mt-3.5 flex gap-2">
                    {!done ? (
                      <button
                        type="button"
                        onClick={(e) => toggleCustomMilestoneComplete(cm.id, e)}
                        className="accent-btn flex-1 rounded-full py-1.5 text-xs font-semibold hover:brightness-105"
                      >
                        Complete & Claim +{cm.rewardCredits} CR
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => equipArtifact(cm.id)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-full py-1.5 text-xs font-semibold transition"
                        style={
                          equipped
                            ? { backgroundColor: `${cm.color}22`, color: cm.color }
                            : { backgroundColor: "rgb(var(--bg-elevated))", color: "rgb(var(--text-primary))" }
                        }
                      >
                        {equipped ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Equipped Relic</span>
                          </>
                        ) : (
                          <span>Equip {cm.artifactName}</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Built-in 28 Milestones */}
            {filteredBuiltIn.map((item) => {
              const { def, current, target, percent, unlocked, claimed, equipped } = item;
              const rMeta = RARITY_META[def.rarity];
              const canClaim = unlocked && !claimed;

              const isShimmery = unlocked && def.rarity !== "common";
              return (
                <div
                  key={def.id}
                  onMouseMove={
                    isShimmery
                      ? (e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          e.currentTarget.style.setProperty(
                            "--mx",
                            `${((e.clientX - rect.left) / rect.width) * 100}%`
                          );
                          e.currentTarget.style.setProperty(
                            "--my",
                            `${((e.clientY - rect.top) / rect.height) * 100}%`
                          );
                        }
                      : undefined
                  }
                  className={`surface-card relative flex flex-col justify-between rounded-[22px] p-4 transition ${
                    isShimmery ? "artifact-sheen " : ""
                  }${unlocked ? "hover:-translate-y-0.5" : "opacity-80"}`}
                  style={
                    canClaim
                      ? { boxShadow: `0 0 0 1.5px ${def.color}88 inset, 0 12px 32px -18px ${def.color}66` }
                      : equipped
                      ? { boxShadow: `0 0 0 1.5px ${def.color}55 inset` }
                      : undefined
                  }
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-2xl"
                        style={{
                          backgroundColor: unlocked
                            ? `${def.color}18`
                            : "rgb(var(--bg-elevated) / 0.65)",
                        }}
                      >
                        <ArtifactEmblem
                          shape={def.artifactShape}
                          color={def.color}
                          size={34}
                          locked={!unlocked}
                          glow={unlocked}
                        />
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span
                          className="rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: `${rMeta.color}1E`,
                            color: rMeta.color,
                          }}
                        >
                          {rMeta.label}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-accent">
                          +{def.rewardCredits} CR · +{def.rewardXp} XP
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <h3 className="text-[14px] font-semibold tracking-tight text-ink">
                        {def.title}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-muted">
                      {def.description}
                    </p>
                    <div className="mt-2 font-mono text-[10px] text-muted">
                      Artifact:{" "}
                      <span
                        className="font-semibold"
                        style={{ color: unlocked ? def.color : undefined }}
                      >
                        {def.artifactName}
                      </span>
                    </div>
                  </div>

                  {/* Live progress bar + Claim / Equip action */}
                  <div className="mt-3.5">
                    {!unlocked && (
                      <>
                        <div className="mb-1 flex justify-between font-mono text-[10px] text-muted">
                          <span>
                            {current} / {target} {def.unit}
                          </span>
                          <span>{percent}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-borderline/55">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${percent}%`, backgroundColor: def.color }}
                          />
                        </div>
                      </>
                    )}

                    {canClaim && (
                      <button
                        type="button"
                        onClick={(e) => claimMilestoneReward(def.id, e)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold text-white shadow-md transition hover:brightness-110"
                        style={{ backgroundColor: def.color }}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Claim +{def.rewardCredits} CR & Relic</span>
                      </button>
                    )}

                    {unlocked && claimed && (
                      <button
                        type="button"
                        onClick={() => equipArtifact(def.id)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition"
                        style={
                          equipped
                            ? { backgroundColor: `${def.color}22`, color: def.color }
                            : {
                                backgroundColor: "rgb(var(--bg-elevated) / 0.8)",
                                color: "rgb(var(--text-primary))",
                              }
                        }
                      >
                        {equipped ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Equipped on Sidebar</span>
                          </>
                        ) : (
                          <span>Equip {def.artifactName}</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Redemption Ledger */}
      {activeTab === "ledger" && (
        <section className="surface-card rounded-[22px] p-5">
          <h2 className="text-[15px] font-semibold text-ink">Redemption Ledger</h2>
          <p className="mt-0.5 text-xs text-muted">
            {totals.spentCredits} CR spent across {data.redemptions.length} redemptions
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {data.redemptions.length === 0 ? (
              <p className="rounded-2xl bg-elevated/40 p-8 text-center text-xs text-muted">
                No redemptions yet. Claim milestones or finish tasks and enjoy something guilt-free.
              </p>
            ) : (
              data.redemptions.map((entry) => (
                <div
                  key={entry.id}
                  className="group flex items-center justify-between gap-2 rounded-2xl bg-elevated/45 px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-ink">{entry.rewardTitle}</div>
                    <div className="font-mono text-[11px] text-muted">
                      {entry.dateKey} · -{entry.cost} CR
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteRedemption(entry.id)}
                    className="rounded-xl p-2 text-muted opacity-0 transition hover:bg-card hover:text-ink group-hover:opacity-100"
                    title="Refund / remove entry"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Reward Editor Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Reward" : "New Shop Reward"}
        subtitle="Price your real-life rewards however motivates you best."
      >
        <form onSubmit={handleSaveReward} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Reward Name</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 1 Episode of One Piece"
              required
              className="rounded-xl bg-elevated/70 px-3 py-2 text-sm text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Cost (CR)</span>
            <input
              type="number"
              min={1}
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-sm text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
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
                    className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                      icon === ic
                        ? "accent-btn shadow-sm"
                        : "bg-elevated/60 text-muted hover:text-ink"
                    }`}
                  >
                    <Ico className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Description</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="rounded-xl bg-elevated/70 px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
            />
          </label>
          <button
            type="submit"
            className="accent-btn rounded-xl py-2.5 text-xs font-semibold hover:brightness-105"
          >
            {editing ? "Save Reward" : "Create Reward"}
          </button>
        </form>
      </Drawer>

      {/* Custom Milestone & Artifact Creator Drawer */}
      <Drawer
        open={cmDrawerOpen}
        onClose={() => setCmDrawerOpen(false)}
        title="Create Custom Milestone"
        subtitle="Attach your own collectible artifact relic and CR/XP reward."
      >
        <form onSubmit={handleSaveCustomMilestone} className="flex flex-col gap-4">
          <div className="flex items-center gap-4 rounded-2xl bg-elevated/50 p-4">
            <ArtifactEmblem shape={cmShape} color={cmColor} size={46} glow />
            <div>
              <div className="text-sm font-bold text-ink">{cmArtifactName || "Custom Relic"}</div>
              <div className="font-mono text-[10px] uppercase text-muted">
                {cmRarity} · +{cmCr} CR · +{cmXp} XP
              </div>
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Milestone Title</span>
            <input
              value={cmTitle}
              onChange={(e) => setCmTitle(e.target.value)}
              placeholder="e.g. Finish Full Semester Notes"
              required
              className="rounded-xl bg-elevated/70 px-3 py-2 text-sm text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Artifact Name</span>
            <input
              value={cmArtifactName}
              onChange={(e) => setCmArtifactName(e.target.value)}
              placeholder="e.g. Scholar's Crown"
              className="rounded-xl bg-elevated/70 px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Description</span>
            <textarea
              value={cmDesc}
              onChange={(e) => setCmDesc(e.target.value)}
              rows={2}
              className="rounded-xl bg-elevated/70 px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/60 focus:ring-accent"
            />
          </label>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-muted">Artifact Shape</span>
            <div className="grid grid-cols-8 gap-1.5">
              {ARTIFACT_SHAPES.map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => setCmShape(shape)}
                  className={`flex h-9 items-center justify-center rounded-xl transition ${
                    cmShape === shape
                      ? "bg-card ring-2 ring-accent shadow-sm"
                      : "bg-elevated/55 hover:bg-elevated"
                  }`}
                  title={shape}
                >
                  <ArtifactEmblem shape={shape} color={cmColor} size={24} />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <select
              value={cmRarity}
              onChange={(e) => setCmRarity(e.target.value as MilestoneRarity)}
              className="rounded-xl bg-elevated/70 px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/60"
            >
              <option value="common">Common</option>
              <option value="rare">Rare</option>
              <option value="epic">Epic</option>
              <option value="mythic">Mythic</option>
            </select>
            <ColorPicker value={cmColor} onChange={setCmColor} compact />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">CR Reward</span>
              <input
                type="number"
                min={0}
                value={cmCr}
                onChange={(e) => setCmCr(Number(e.target.value))}
                className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">XP Reward</span>
              <input
                type="number"
                min={0}
                value={cmXp}
                onChange={(e) => setCmXp(Number(e.target.value))}
                className="rounded-xl bg-elevated/70 px-3 py-2 font-mono text-xs text-ink outline-none ring-1 ring-borderline/60"
              />
            </label>
          </div>

          <button
            type="submit"
            className="accent-btn rounded-xl py-2.5 text-xs font-semibold hover:brightness-105"
          >
            Create Milestone & Artifact
          </button>
        </form>
      </Drawer>
    </div>
  );
}
