"use client";

import { TrendingUp, TrendingDown, DollarSign, BarChart2, Percent } from "lucide-react";
import { PortfolioStats } from "@/lib/api";

interface Props {
  stats: PortfolioStats;
}

const fmt = (n: number, decimals = 2) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export default function StatsCards({ stats }: Props) {
  const isProfit = stats.total_profit_loss >= 0;

  const cards = [
    {
      label: "Portfolio Value",
      value: `$${fmt(stats.total_value)}`,
      sub: "Current market value",
      icon: DollarSign,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-500/15",
      border: "border-blue-500/20",
    },
    {
      label: "Total Cost",
      value: `$${fmt(stats.total_cost)}`,
      sub: "Initial investment",
      icon: BarChart2,
      iconColor: "text-violet-400",
      iconBg: "bg-violet-500/15",
      border: "border-violet-500/20",
    },
    {
      label: "Total P&L",
      value: `${isProfit ? "+" : ""}$${fmt(stats.total_profit_loss)}`,
      sub: `${isProfit ? "+" : ""}${fmt(stats.total_profit_loss_pct, 2)}% all time`,
      icon: isProfit ? TrendingUp : TrendingDown,
      iconColor: isProfit ? "text-emerald-400" : "text-red-400",
      iconBg: isProfit ? "bg-emerald-500/15" : "bg-red-500/15",
      border: isProfit ? "border-emerald-500/20" : "border-red-500/20",
      valueColor: isProfit ? "text-emerald-400" : "text-red-400",
    },
    {
      label: "Return %",
      value: `${isProfit ? "+" : ""}${fmt(stats.total_profit_loss_pct, 2)}%`,
      sub: `${stats.holdings.length} asset${stats.holdings.length !== 1 ? "s" : ""}`,
      icon: Percent,
      iconColor: isProfit ? "text-emerald-400" : "text-red-400",
      iconBg: isProfit ? "bg-emerald-500/15" : "bg-red-500/15",
      border: isProfit ? "border-emerald-500/20" : "border-red-500/20",
      valueColor: isProfit ? "text-emerald-400" : "text-red-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`relative bg-[#111827] border ${card.border} rounded-xl p-4 overflow-hidden`}
          >
            <div className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-5 bg-white translate-x-8 -translate-y-8" />
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs text-slate-500 font-medium">{card.label}</p>
              <div className={`w-7 h-7 rounded-lg ${card.iconBg} flex items-center justify-center`}>
                <Icon size={13} className={card.iconColor} />
              </div>
            </div>
            <p className={`text-lg font-bold number ${card.valueColor ?? "text-white"} leading-tight`}>
              {card.value}
            </p>
            <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
