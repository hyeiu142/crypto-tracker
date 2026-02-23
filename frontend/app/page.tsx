"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, RefreshCw, AlertCircle, Activity, Wallet } from "lucide-react";
import { api, PortfolioStats } from "@/lib/api";
import StatsCards from "@/components/StatsCards";
import PortfolioChart from "@/components/PortfolioChart";
import PortfolioTable from "@/components/PortfolioTable";
import AddHoldingModal from "@/components/AddHoldingModal";

export default function HomePage() {
  const [stats, setStats] = useState<PortfolioStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchPortfolio = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const data = await api.getPortfolio();
      setStats(data);
      setLastUpdated(new Date());
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to connect to API. Ensure the backend is running."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
    // Auto-refresh every 30s to simulate live prices
    const interval = setInterval(() => fetchPortfolio(true), 30_000);
    return () => clearInterval(interval);
  }, [fetchPortfolio]);

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      {/* Topbar */}
      <header className="border-b border-[#1f2937] bg-[#0d1520]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <Wallet size={14} className="text-white" />
            </div>
            <span className="text-sm font-bold text-white tracking-tight">
              CryptoTracker
            </span>
            <span className="hidden sm:flex items-center gap-1 ml-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-slow" />
              <span className="text-[10px] font-medium text-emerald-400">LIVE</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="hidden sm:block text-xs text-slate-600">
                Updated{" "}
                {lastUpdated.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            )}
            <button
              onClick={() => fetchPortfolio(true)}
              disabled={refreshing}
              className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors disabled:opacity-40"
              title="Refresh"
            >
              <RefreshCw
                size={13}
                className={`text-slate-400 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
            >
              <Plus size={12} />
              Add Holding
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-5">
        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-24 bg-[#111827] border border-[#1f2937] rounded-xl animate-pulse"
                />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 h-80 bg-[#111827] border border-[#1f2937] rounded-xl animate-pulse" />
              <div className="h-80 bg-[#111827] border border-[#1f2937] rounded-xl animate-pulse" />
            </div>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 rounded-full bg-red-500/15 flex items-center justify-center">
              <AlertCircle size={24} className="text-red-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-white mb-1">Connection Error</p>
              <p className="text-xs text-slate-500 max-w-sm">{error}</p>
            </div>
            <button
              onClick={() => fetchPortfolio()}
              className="px-4 py-2 rounded-lg bg-[#1f2937] hover:bg-[#374151] text-slate-300 text-xs transition-colors flex items-center gap-2"
            >
              <RefreshCw size={12} />
              Retry
            </button>
          </div>
        )}

        {/* Content */}
        {!loading && !error && stats && (
          <>
            <StatsCards stats={stats} />

            {stats.holdings.length === 0 ? (
              <div className="bg-[#111827] border border-dashed border-[#374151] rounded-xl p-16 text-center">
                <div className="w-12 h-12 rounded-full bg-blue-500/15 flex items-center justify-center mx-auto mb-4">
                  <Activity size={20} className="text-blue-400" />
                </div>
                <p className="text-sm font-semibold text-white mb-1">
                  Your portfolio is empty
                </p>
                <p className="text-xs text-slate-500 mb-5">
                  Add your first crypto holding to start tracking performance
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
                >
                  <Plus size={13} />
                  Add First Holding
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                  <PortfolioTable
                    holdings={stats.holdings}
                    onRefresh={() => fetchPortfolio(true)}
                  />
                </div>
                <div>
                  <PortfolioChart holdings={stats.holdings} />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <AddHoldingModal
          onClose={() => setShowModal(false)}
          onAdded={() => fetchPortfolio(true)}
        />
      )}
    </div>
  );
}
