"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DailyBarChart from "@/components/admin/DailyBarChart";
import type { DailyCount } from "@/lib/posthog-query";

function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function monthOptions() {
  const now = new Date();
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
    return { value, label: label.charAt(0).toUpperCase() + label.slice(1) };
  });
}

function MonthPicker({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Mes"
        onClick={() => setOpen((current) => !current)}
        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] text-warm-dark border border-warm-gray-100 hover:border-rosa-200 transition-colors cursor-pointer"
      >
        <span>{selected?.label}</span>
        <svg
          viewBox="0 0 12 12"
          className={`w-3 h-3 text-warm-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Mes"
          className="absolute left-0 top-full z-20 mt-1.5 min-w-[11.5rem] max-h-56 overflow-auto rounded-2xl bg-white border border-warm-gray-100 shadow-[0_8px_24px_rgba(61,44,44,0.08)] p-1.5 [scrollbar-width:thin] [scrollbar-color:var(--color-warm-gray-200)_transparent]"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`w-full text-left rounded-xl px-3 py-1.5 text-[11px] transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-rosa-50 text-rosa-500"
                      : "text-warm-dark hover:bg-crema"
                  }`}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function MonthlyDailyCharts({
  pageviews,
  leads,
}: {
  pageviews: DailyCount[];
  leads: DailyCount[];
}) {
  const months = useMemo(() => monthOptions(), []);
  const [month, setMonth] = useState(currentMonthKey);

  const monthPageviews = pageviews.filter((day) => day.date.startsWith(month));
  const monthLeads = leads.filter((day) => day.date.startsWith(month));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-6">
      <DailyBarChart
        key={`pageviews-${month}`}
        title="Visitas por día"
        data={monthPageviews}
        color="#C07170"
        unit="visitas"
        unitSingular="visita"
        toolbar={<MonthPicker value={month} options={months} onChange={setMonth} />}
      />
      <DailyBarChart
        key={`leads-${month}`}
        title="Formularios completados por día"
        data={monthLeads}
        color="#1565A0"
        unit="formularios"
        unitSingular="formulario"
      />
    </div>
  );
}
