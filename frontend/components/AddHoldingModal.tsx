"use client";

import { useState } from "react";
import { X, Plus, AlertCircle } from "lucide-react";
import { api, HoldingCreate } from "@/lib/api";

interface Props {
  onClose: () => void;
  onAdded: () => void;
}

const POPULAR = ["BTC", "ETH", "SOL", "BNB", "XRP", "ADA", "DOGE", "AVAX"];

export default function AddHoldingModal({ onClose, onAdded }: Props) {
  const [form, setForm] = useState<HoldingCreate>({
    symbol: "",
    amount: 0,
    buy_price: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.symbol.trim()) return setError("Symbol is required");
    if (form.amount <= 0) return setError("Amount must be greater than 0");
    if (form.buy_price <= 0) return setError("Buy price must be greater than 0");

    setLoading(true);
    setError(null);
    try {
      await api.addHolding({
        ...form,
        symbol: form.symbol.toUpperCase().trim(),
      });
      onAdded();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add holding");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-md mx-4 bg-[#111827] border border-[#1f2937] rounded-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#1f2937]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Plus size={14} className="text-blue-400" />
            </div>
            <h2 className="text-sm font-semibold text-white">Add Holding</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <X size={14} className="text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Quick Select */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              Quick Select
            </label>
            <div className="flex flex-wrap gap-1.5">
              {POPULAR.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, symbol: sym }))}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-all ${
                    form.symbol === sym
                      ? "bg-blue-500 text-white"
                      : "bg-[#1f2937] text-slate-300 hover:bg-[#374151]"
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {/* Symbol */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Symbol <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={form.symbol}
              onChange={(e) =>
                setForm((f) => ({ ...f, symbol: e.target.value.toUpperCase() }))
              }
              placeholder="e.g. BTC"
              maxLength={20}
              className="w-full px-3 py-2 bg-[#0a0e17] border border-[#374151] rounded-lg text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
            />
          </div>

          {/* Amount & Buy Price side by side */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Amount <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                value={form.amount || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, amount: parseFloat(e.target.value) }))
                }
                placeholder="0.00"
                step="any"
                min="0"
                className="w-full px-3 py-2 bg-[#0a0e17] border border-[#374151] rounded-lg text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Buy Price ($) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                value={form.buy_price || ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    buy_price: parseFloat(e.target.value),
                  }))
                }
                placeholder="0.00"
                step="any"
                min="0"
                className="w-full px-3 py-2 bg-[#0a0e17] border border-[#374151] rounded-lg text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
              />
            </div>
          </div>

          {/* Cost preview */}
          {form.amount > 0 && form.buy_price > 0 && (
            <div className="px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-xs text-blue-300">
                Total cost basis:{" "}
                <span className="font-mono font-semibold">
                  ${(form.amount * form.buy_price).toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg">
              <AlertCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
              <p className="text-xs text-red-300">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg bg-[#1f2937] hover:bg-[#374151] text-slate-300 text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus size={14} />
                  Add Holding
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
