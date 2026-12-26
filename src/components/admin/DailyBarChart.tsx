"use client";

import { useState, type ReactNode } from "react";
import type { DailyCount } from "@/lib/posthog-query";

function formatDay(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}

export default function DailyBarChart({
  title,
  data,
  color,
  unit,
  unitSingular,
  toolbar,
}: {
  title: string;
  data: DailyCount[];
  color: string;
  unit: string;
  unitSingular: string;
  toolbar?: ReactNode;
}) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const max = Math.max(...data.map((d) => d.count), 1);
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const labelIndices = new Set([0, Math.floor((data.length - 1) / 2), data.length - 1]);
  const activeDate = hoveredDate ?? selectedDate;
  const activeDay = data.find((d) => d.date === activeDate) ?? null;
  const unitLabel = (count: number) => (count === 1 ? unitSingular : unit);

  return (
    <div className="bg-crema rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <p className="text-[10px] font-medium text-warm-gray-400 uppercase tracking-[0.12em]">{title}</p>
          {toolbar}
        </div>
        <p className="text-sm font-medium text-warm-dark text-right tabular-nums shrink-0">
          {activeDay ? `${formatDay(activeDay.date)} · ${activeDay.count} ${unitLabel(activeDay.count)}` : total}
        </p>
      </div>
      {total === 0 ? (
        <p className="text-sm text-warm-gray-300">Sin datos todavía.</p>
      ) : (
        <>
          <div className="flex items-end gap-[2px] h-20">
            {data.map((d) => {
              const heightPct = Math.max((d.count / max) * 100, d.count > 0 ? 6 : 3);
              const isActive = d.date === activeDate;
              return (
                <button
                  key={d.date}
                  type="button"
                  aria-label={`${formatDay(d.date)}: ${d.count} ${unitLabel(d.count)}`}
                  aria-pressed={selectedDate === d.date}
                  onMouseEnter={() => setHoveredDate(d.date)}
                  onMouseLeave={() => setHoveredDate(null)}
                  onFocus={() => setHoveredDate(d.date)}
                  onBlur={() => setHoveredDate(null)}
                  onClick={() => setSelectedDate((current) => (current === d.date ? null : d.date))}
                  className="flex-1 min-w-0 max-w-[16px] h-full flex items-end cursor-pointer"
                >
                  <span
                    className="block w-full rounded-t-[3px] transition-opacity"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: d.count > 0 ? color : "var(--color-warm-gray-200)",
                      opacity: activeDate && !isActive ? 0.35 : 1,
                    }}
                  />
                </button>
              );
            })}
          </div>
          <div className="flex gap-[2px] mt-1.5 relative h-3">
            {data.map((d, i) => (
              <span key={d.date} className="flex-1 min-w-0 max-w-[16px] relative">
                {labelIndices.has(i) && (
                  <span
                    className={`absolute top-0 whitespace-nowrap text-[9px] text-warm-gray-300 ${
                      i === 0 ? "left-0" : i === data.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2"
                    }`}
                  >
                    {formatDay(d.date)}
                  </span>
                )}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
