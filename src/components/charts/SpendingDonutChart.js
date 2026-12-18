"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { CHART_PALETTE, formatCurrency } from "@/lib/utils";

function DonutTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border border-[var(--line)] bg-white px-3 py-2 shadow-lg text-xs">
      <p className="font-medium text-[var(--ink)]">{item.name}</p>
      <p className="mt-0.5 font-semibold tabular-nums text-[var(--blue-dark)]">
        {formatCurrency(item.value, currency)}
      </p>
    </div>
  );
}

export function SpendingDonutChart({
  data,
  total = 0,
  currency = "INR",
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-[var(--line)] bg-[var(--background)]/60 text-xs text-[var(--muted)]">
        No expense breakdown available yet.
      </div>
    );
  }

  const topCategories = data.slice(0, 5);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<DonutTooltip currency={currency} />} />
            <Pie
              data={topCategories}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={74}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {topCategories.map((entry, idx) => (
                <Cell
                  key={entry.name}
                  fill={CHART_PALETTE[idx % CHART_PALETTE.length]}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Spent
          </span>
          <span className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--ink)] truncate max-w-[96px]">
            {formatCurrency(total, currency, { decimals: 0 })}
          </span>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-2.5">
        {topCategories.map((item, idx) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <li
              key={item.name}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="flex items-center gap-2 min-w-0 text-[var(--muted)]">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length],
                  }}
                />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="shrink-0 font-medium tabular-nums text-[var(--ink)]">
                {formatCurrency(item.value, currency, { decimals: 0 })}
                <span className="ml-1.5 text-[11px] text-[var(--muted)]">
                  {pct}%
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

