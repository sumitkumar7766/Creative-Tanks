"use client";

import React from "react";

export function EnquiriesLineChart({
  data,
}: {
  data: { _id: string; count: number; value?: number }[];
}) {
  if (!data || data.length === 0) {
    return (
      <div className="h-52 flex items-center justify-center text-xs text-[#8B96A5] border border-dashed border-[#242C38] rounded-xl">
        No enquiry activity recorded for this time period yet.
      </div>
    );
  }

  const width = 620;
  const height = 200;
  const padX = 36;
  const padY = 24;
  const maxVal = Math.max(...data.map((d) => d.count), 4);

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - (d.count / maxVal) * (height - padY * 2);
    return { x, y, label: d._id, count: d.count, value: d.value || 0 };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`
      : "";

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 min-w-[420px]">
        <defs>
          <linearGradient id="ctArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF6B2C" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF6B2C" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
          const y = height - padY - t * (height - padY * 2);
          return (
            <g key={idx}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#242C38"
                strokeDasharray="3 3"
              />
              <text x={8} y={y + 4} fill="#8B96A5" fontSize="10">
                {Math.round(t * maxVal)}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#ctArea)" />}
        {points.length > 1 && (
          <path d={linePath} fill="none" stroke="#FF6B2C" strokeWidth="2.5" strokeLinecap="round" />
        )}

        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#08090D" stroke="#FF6B2C" strokeWidth="2.5" />
            <text x={p.x} y={height - 6} textAnchor="middle" fill="#8B96A5" fontSize="10">
              {p.label.slice(-5)}
            </text>
            <title>{`${p.label}: ${p.count} enquiries`}</title>
          </g>
        ))}
      </svg>
    </div>
  );
}

const DONUT_COLORS = [
  "#FF6B2C",
  "#10B981",
  "#3B82F6",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#EF4444",
  "#64748B",
];

export function DonutDistributionChart({
  data,
  emptyLabel = "No records yet",
}: {
  data: { _id: string; count: number }[];
  emptyLabel?: string;
}) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  if (!data || data.length === 0 || total === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-[#8B96A5] border border-dashed border-[#242C38] rounded-xl">
        {emptyLabel}
      </div>
    );
  }

  let cumulative = 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          {data.map((item, idx) => {
            const pct = item.count / total;
            const dash = pct * circumference;
            const offset = -cumulative * circumference;
            cumulative += pct;
            return (
              <circle
                key={item._id || idx}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={DONUT_COLORS[idx % DONUT_COLORS.length]}
                strokeWidth="16"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black text-[#F5F7FA]">{total}</span>
          <span className="text-[10px] text-[#8B96A5]">Total</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {data.map((item, idx) => (
          <div key={item._id || idx} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
              />
              <span className="text-[#F5F7FA] capitalize">
                {(item._id || "other").replace(/_/g, " ")}
              </span>
            </div>
            <span className="font-mono text-[#8B96A5]">
              {item.count} ({Math.round((item.count / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HorizontalBarChart({
  data,
  emptyLabel = "No data recorded yet",
}: {
  data: { label: string; count: number }[];
  emptyLabel?: string;
}) {
  if (!data || data.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-[#8B96A5] border border-dashed border-[#242C38] rounded-xl">
        {emptyLabel}
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-3">
      {data.map((item, idx) => (
        <div key={idx} className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#F5F7FA] capitalize font-medium">
              {item.label.replace(/_/g, " ")}
            </span>
            <span className="font-mono text-[#8B96A5]">{item.count}</span>
          </div>
          <div className="h-2 rounded-full bg-[#08090D] border border-[#242C38] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#FF9B45] transition-all duration-500"
              style={{ width: `${Math.max(4, (item.count / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
