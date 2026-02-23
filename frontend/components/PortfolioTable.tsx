"use client";

import { useState } from "react";
import { Trash2, TrendingUp, TrendingDown, ChevronUp, ChevronDown } from "lucide-react";
import { HoldingWithPrice, api } from "@/lib/api";

interface Props {
  holdings: HoldingWithPrice[];
  onRefresh: () => void;
}

type SortKey = "symbol" | "amount" | "buy_price" | "current_price" | "current_value" | "profit_loss_pct";

const fmt = (n: number, decimals = 2) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const fmtPrice = (n: number) => {
  if (n >= 1000) return fmt(n, 2);
  if (n >= 1) return fmt(n, 4);
  return n.toFixed(6);
};

export default function PortfolioTable({ holdings, onRefresh }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("current_value");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [deleting, setDeleting] = useState<number | null>(null);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sorted = [...holdings].sort((a, b) => {
    const av = a[sortKey] as number | string;
    const bv = b[sortKey] as number | string;
    const mul = sortDir === "asc" ? 1 : -1;
    if (typeof av === "string") return mul * av.localeCompare(bv as string);
    return mul * ((av as number) - (bv as number));
  });

  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      await api.deleteHolding(id);
      onRefresh();
    } catch (err) {
      console.error("Failed to delete:", err);
    } finally {
      setDeleting(null);
    }
  };

  const totalValue = holdings.reduce((s, h) => s + h.current_value, 0);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col)
      return <ChevronUp size={10} className="text-slate-600 ml-0.5" />;
    return sortDir === "asc" ? (
      <ChevronUp size={10} className="text-blue-400 ml-0.5" />
    ) : (
      <ChevronDown size={10} className="text-blue-400 ml-0.5" />
    );
  };

  const th = (label: string, col: SortKey, align: "left" | "right" = "right") => (
    <th
      onClick={() => handleSort(col)}
      className={`px-3 py-2.5 text-${align} text-xs font-medium text-slate-500 cursor-pointer select-none hover:text-slate-300 transition-colors whitespace-nowrap`}
    >
      <span className="inline-flex items-center gap-0.5">
        {label}
        <SortIcon col={col} />
      </span>
    </th>
  );

  if (!holdings.length) {
    return (
      <div className="bg-[#111827] border border-[#1f2937] rounded-xl p-10 text-center">
        <p className="text-slate-600 text-sm">No holdings yet. Add your first asset!</p>
      </div>
    );
  }

  return (
    <div className="bg-[#111827] border border-[#1f2937] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1f2937]">
        <h3 className="text-sm font-semibold text-white">Holdings</h3>
        <span className="text-xs text-slate-500 number">{holdings.length} assets</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#0d1520]">
            <tr>
              {th("Asset", "symbol", "left")}
              {th("Amount", "amount")}
              {th("Buy Price", "buy_price")}
              {th("Current", "current_price")}
              {th("Value", "current_value")}
              {th("P&L %", "profit_loss_pct")}
              <th className="px-3 py-2.5 text-right text-xs font-medium text-slate-500 whitespace-nowrap">
                Weight
              </th>
              <th className="px-3 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f2937]">
            {sorted.map((h) => {
              const isProfit = h.profit_loss >= 0;
              const weight = totalValue > 0 ? (h.current_value / totalValue) * 100 : 0;
              return (
                <tr
                  key={h.id}
                  className="hover:bg-white/[0.02] transition-colors group"
                >
                  {/* Asset */}
                  <td className="px-3 py-3 text-left">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {h.symbol[0]}
                      </div>
                      <span className="text-sm font-mono font-semibold text-white">
                        {h.symbol}
                      </span>
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="px-3 py-3 text-right">
                    <span className="text-xs number text-slate-300">{fmtPrice(h.amount)}</span>
                  </td>

                  {/* Buy Price */}
                  <td className="px-3 py-3 text-right">
                    <span className="text-xs number text-slate-400">${fmtPrice(h.buy_price)}</span>
                  </td>

                  {/* Current Price */}
                  <td className="px-3 py-3 text-right">
                    <span className="text-xs number text-slate-300">${fmtPrice(h.current_price)}</span>
                  </td>

                  {/* Value */}
                  <td className="px-3 py-3 text-right">
                    <span className="text-sm number font-semibold text-white">
                      ${fmt(h.current_value)}
                    </span>
                  </td>

                  {/* P&L % */}
                  <td className="px-3 py-3 text-right">
                    <div
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono font-medium ${
                        isProfit
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-red-500/15 text-red-400"
                      }`}
                    >
                      {isProfit ? (
                        <TrendingUp size={10} />
                      ) : (
                        <TrendingDown size={10} />
                      )}
                      {isProfit ? "+" : ""}
                      {fmt(h.profit_loss_pct)}%
                    </div>
                  </td>

                  {/* Weight */}
                  <td className="px-3 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-[#1f2937] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${Math.min(weight, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs number text-slate-500 w-9 text-right">
                        {fmt(weight, 1)}%
                      </span>
                    </div>
                  </td>

                  {/* Delete */}
                  <td className="px-3 py-3">
                    <button
                      onClick={() => handleDelete(h.id)}
                      disabled={deleting === h.id}
                      className="w-6 h-6 rounded-md opacity-0 group-hover:opacity-100 hover:bg-red-500/20 flex items-center justify-center transition-all disabled:opacity-50"
                    >
                      {deleting === h.id ? (
                        <span className="w-3 h-3 border border-red-400/50 border-t-red-400 rounded-full animate-spin" />
                      ) : (
                        <Trash2 size={11} className="text-red-400" />
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
