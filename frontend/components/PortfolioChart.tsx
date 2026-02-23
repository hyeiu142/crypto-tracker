"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { HoldingWithPrice } from "@/lib/api";

interface Props {
  holdings: HoldingWithPrice[];
}

const COLORS = [
  "#3b82f6", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b",
  "#ef4444", "#ec4899", "#84cc16", "#f97316", "#6366f1",
];

const fmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: { symbol: string; current_value: number; pct: number };
  }>;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-[#1f2937] border border-[#374151] rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs font-mono font-bold text-white mb-1">{d.symbol}</p>
      <p className="text-xs text-slate-300">
        Value: <span className="text-white font-mono">${fmt(d.current_value)}</span>
      </p>
      <p className="text-xs text-slate-300">
        Weight: <span className="text-white font-mono">{fmt(d.pct)}%</span>
      </p>
    </div>
  );
};

interface LabelProps {
  cx: number;
  cy: number;
  midAngle: number;
  outerRadius: number;
  pct: number;
  symbol: string;
}

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({
  cx, cy, midAngle, outerRadius, pct, symbol,
}: LabelProps) => {
  if (pct < 5) return null;
  const radius = outerRadius + 20;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      fill="#94a3b8"
      fontSize={10}
      fontFamily="monospace"
    >
      {symbol}
    </text>
  );
};

export default function PortfolioChart({ holdings }: Props) {
  if (!holdings.length) {
    return (
      <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-6 flex items-center justify-center h-72">
        <p className="text-slate-600 text-sm">No data to display</p>
      </div>
    );
  }

  const totalValue = holdings.reduce((s, h) => s + h.current_value, 0);
  const data = holdings
    .map((h) => ({
      symbol: h.symbol,
      current_value: h.current_value,
      pct: totalValue > 0 ? (h.current_value / totalValue) * 100 : 0,
    }))
    .sort((a, b) => b.current_value - a.current_value);

  return (
    <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">Distribution</h3>
        <span className="text-xs text-slate-500">{holdings.length} assets</span>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="current_value"
            nameKey="symbol"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={2}
            labelLine={false}
            label={renderCustomLabel as unknown as boolean}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={7}
            formatter={(value: string) => (
              <span className="text-xs text-slate-400 font-mono">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
