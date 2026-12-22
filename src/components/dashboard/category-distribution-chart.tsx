"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PieChart as PieChartIcon, Sparkles, Target } from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
} from "recharts";
import { Card } from "@/components/ui/card";

export interface CategoryDistributionItem {
  category: string;
  count: number;
}

interface EnrichedCategoryItem extends CategoryDistributionItem {
  percent: number;
  percentLabel: string;
  color: string;
  shortName: string;
}

const PALETTE = [
  "#0f3d2e", // Deep Forest Emerald
  "#d4af37", // Champagne Gold
  "#1e6b52", // Rich Jade
  "#b88c1e", // Burnished Amber Gold
  "#3d8b70", // Sage Emerald
  "#dfc05c", // Warm Soft Gold
  "#68a38f", // Muted Eucalyptus
];

function formatPercent(value: number): string {
  if (value === 0) return "0%";
  if (Number.isInteger(value)) return `${value}%`;
  return `${value.toFixed(1).replace(/\.0$/, "")}%`;
}

function shortenCategory(name: string): string {
  if (name.length <= 20) return name;
  return name.replace("Templates", "Tpl.").replace("Illustrations", "Illus.");
}

interface ActiveShapeProps {
  cx?: number;
  cy?: number;
  innerRadius?: number;
  outerRadius?: number;
  startAngle?: number;
  endAngle?: number;
  fill?: string;
}

function renderExpandedSector(props: ActiveShapeProps) {
  const {
    cx = 0,
    cy = 0,
    innerRadius = 0,
    outerRadius = 0,
    startAngle = 0,
    endAngle = 0,
    fill = "#0f3d2e",
  } = props;

  return (
    <g>
      {/* Subtle outer halo ring for active slice */}
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 9}
        outerRadius={outerRadius + 13}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.28}
        cornerRadius={6}
      />
      {/* Elevated main slice */}
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 2}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        cornerRadius={8}
        style={{
          filter: "drop-shadow(0px 6px 14px rgba(15, 61, 46, 0.22))",
          transition: "all 220ms ease",
        }}
      />
    </g>
  );
}

interface TooltipPayloadItem {
  payload?: EnrichedCategoryItem;
}

function CustomPercentTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload?.length || !payload[0]?.payload) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-2xl border border-gold-400/40 bg-emerald-950 px-3.5 py-2.5 text-white shadow-xl">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span className="text-xs font-medium text-cream-100">
          {item.category}
        </span>
      </div>
      <p className="mt-1 font-serif text-lg font-bold text-gold-400">
        {item.percentLabel}
      </p>
    </div>
  );
}

export function CategoryDistributionChart({
  items,
}: {
  items: CategoryDistributionItem[];
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"donut" | "radial">("donut");

  const enriched = useMemo<EnrichedCategoryItem[]>(() => {
    const total = items.reduce((sum, item) => sum + Number(item.count || 0), 0);
    if (total === 0) return [];
    return items.map((item, idx) => {
      const pct = Number(((Number(item.count || 0) / total) * 100).toFixed(1));
      return {
        ...item,
        percent: pct,
        percentLabel: formatPercent(pct),
        color: PALETTE[idx % PALETTE.length],
        shortName: shortenCategory(item.category),
      };
    });
  }, [items]);

  const activeItem =
    activeIndex !== null && enriched[activeIndex] ? enriched[activeIndex] : null;
  const topItem = enriched[0] || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card className="relative overflow-hidden p-6">
        {/* Subtle decorative emerald-gold ambient accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gold-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-800/10 blur-3xl"
        />

        {/* Header + View Switcher */}
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-gold-100/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-900">
              <Sparkles className="h-3 w-3 text-gold-600" />
              Category Share (%)
            </div>
            <h2 className="mt-2 font-serif text-xl font-bold text-ink-900 sm:text-2xl">
              Product Category Distribution
            </h2>
            <p className="text-xs text-ink-500">
              Percentage breakdown of active non-archived listings — hover a
              slice or category to inspect.
            </p>
          </div>

          {enriched.length > 0 && (
            <div className="inline-flex items-center rounded-full border border-cream-200 bg-cream-100/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode("donut")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "donut"
                    ? "bg-emerald-900 text-gold-300 shadow-sm"
                    : "text-ink-600 hover:text-emerald-900"
                }`}
              >
                <PieChartIcon className="h-3.5 w-3.5" />
                Donut
              </button>
              <button
                type="button"
                onClick={() => setViewMode("radial")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "radial"
                    ? "bg-emerald-900 text-gold-300 shadow-sm"
                    : "text-ink-600 hover:text-emerald-900"
                }`}
              >
                <Target className="h-3.5 w-3.5" />
                Radial
              </button>
            </div>
          )}
        </div>

        {enriched.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-sage-200 bg-cream-50 px-5 py-12 text-center text-sm text-ink-500">
            No products submitted yet. Category distribution will appear once
            creators publish listings.
          </p>
        ) : (
          <div className="relative mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left: Animated Chart Stage */}
            <div className="relative flex items-center justify-center lg:col-span-5">
              <div className="relative h-[300px] w-full max-w-[320px]">
                <AnimatePresence mode="wait">
                  {viewMode === "donut" ? (
                    <motion.div
                      key="donut"
                      initial={{ opacity: 0, scale: 0.9, rotate: -14 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="relative h-full w-full"
                    >
                      {/* Gently rotating decorative dashed gold orbit ring */}
                      <motion.div
                        aria-hidden="true"
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 34,
                          ease: "linear",
                        }}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-[242px] w-[242px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold-400/50"
                      />

                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={enriched}
                            dataKey="percent"
                            nameKey="category"
                            cx="50%"
                            cy="50%"
                            innerRadius={74}
                            outerRadius={106}
                            paddingAngle={3}
                            cornerRadius={8}
                            startAngle={90}
                            endAngle={-270}
                            stroke="none"
                            isAnimationActive
                            animationBegin={100}
                            animationDuration={1000}
                            activeShape={renderExpandedSector}
                            onMouseEnter={(_data, index) => setActiveIndex(index)}
                            onMouseLeave={() => setActiveIndex(null)}
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            {...({ activeIndex: activeIndex ?? undefined } as any)}
                          >
                            {enriched.map((entry, idx) => (
                              <Cell
                                key={entry.category}
                                fill={entry.color}
                                opacity={
                                  activeIndex === null || activeIndex === idx
                                    ? 1
                                    : 0.38
                                }
                                style={{
                                  cursor: "pointer",
                                  transition: "opacity 220ms ease",
                                }}
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<CustomPercentTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>

                      {/* Dynamic Center Readout */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="flex h-[126px] w-[126px] flex-col items-center justify-center rounded-full border border-cream-200 bg-white/95 px-2 text-center shadow-inner backdrop-blur-sm">
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={activeItem ? activeItem.category : "default"}
                              initial={{ opacity: 0, y: 6, scale: 0.94 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -6, scale: 0.94 }}
                              transition={{ duration: 0.2 }}
                              className="flex flex-col items-center"
                            >
                              <span
                                className="h-1.5 w-6 rounded-full"
                                style={{
                                  backgroundColor:
                                    activeItem?.color || "#d4af37",
                                }}
                              />
                              <span className="mt-1.5 font-serif text-3xl font-bold leading-none text-emerald-950">
                                {activeItem ? activeItem.percentLabel : "100%"}
                              </span>
                              <span className="mt-1.5 line-clamp-2 max-w-[100px] text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                                {activeItem
                                  ? activeItem.shortName
                                  : topItem
                                  ? `${enriched.length} Categories`
                                  : "Active"}
                              </span>
                            </motion.div>
                          </AnimatePresence>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="radial"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="relative h-full w-full"
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart
                          cx="50%"
                          cy="50%"
                          innerRadius="22%"
                          outerRadius="96%"
                          barSize={10}
                          data={[...enriched].reverse()}
                          startAngle={90}
                          endAngle={-210}
                        >
                          <PolarAngleAxis
                            type="number"
                            domain={[0, Math.max(30, (topItem?.percent || 20) + 10)]}
                            tick={false}
                          />
                          <RadialBar
                            background={{ fill: "#f2efe6" }}
                            dataKey="percent"
                            cornerRadius={8}
                            isAnimationActive
                            animationDuration={1000}
                          >
                            {[...enriched].reverse().map((entry) => (
                              <Cell
                                key={entry.category}
                                fill={entry.color}
                                opacity={
                                  activeItem === null ||
                                  activeItem.category === entry.category
                                    ? 1
                                    : 0.35
                                }
                              />
                            ))}
                          </RadialBar>
                          <Tooltip content={<CustomPercentTooltip />} />
                        </RadialBarChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute bottom-2 right-3 text-right">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                          Top Share
                        </p>
                        <p className="font-serif text-xl font-bold text-emerald-950">
                          {activeItem
                            ? activeItem.percentLabel
                            : topItem?.percentLabel || "0%"}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right: Interactive Percentage Share Bars */}
            <div className="space-y-3 lg:col-span-7">
              {enriched.map((cat, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <motion.div
                    key={cat.category}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.38,
                      delay: 0.08 + idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onMouseLeave={() => setActiveIndex(null)}
                    onClick={() =>
                      setActiveIndex((prev) => (prev === idx ? null : idx))
                    }
                    className={`group rounded-2xl border px-4 py-3 transition-all cursor-pointer ${
                      isActive
                        ? "border-gold-400 bg-white shadow-[0_8px_24px_rgba(15,61,46,0.08)] -translate-y-0.5"
                        : "border-cream-200/90 bg-cream-50/75 hover:border-sage-200 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`h-3 w-3 shrink-0 rounded-full ring-2 ring-white transition-transform ${
                            isActive ? "scale-125" : ""
                          }`}
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate text-sm font-semibold text-ink-900">
                          {cat.category}
                        </span>
                        {idx === 0 && (
                          <span className="hidden rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-700 sm:inline-block">
                            Leading
                          </span>
                        )}
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2.5 py-0.5 font-serif text-sm font-bold transition-colors"
                        style={{
                          backgroundColor: isActive ? cat.color : "#eef2ee",
                          color: isActive ? "#ffffff" : "#0f3d2e",
                        }}
                      >
                        {cat.percentLabel}
                      </span>
                    </div>

                    {/* Animated Share Bar */}
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-cream-200/80">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(4, cat.percent)}%` }}
                        transition={{
                          duration: 0.9,
                          delay: 0.15 + idx * 0.07,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${cat.color} 0%, ${
                            idx % 2 === 0 ? "#1f7a5c" : "#ebd17a"
                          } 100%)`,
                        }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
