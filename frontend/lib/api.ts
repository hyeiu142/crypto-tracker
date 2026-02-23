const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Holding {
  id: number;
  symbol: string;
  amount: number;
  buy_price: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface HoldingWithPrice extends Holding {
  current_price: number;
  current_value: number;
  cost_basis: number;
  profit_loss: number;
  profit_loss_pct: number;
}

export interface PortfolioStats {
  total_value: number;
  total_cost: number;
  total_profit_loss: number;
  total_profit_loss_pct: number;
  holdings: HoldingWithPrice[];
}

export interface HoldingCreate {
  symbol: string;
  amount: number;
  buy_price: number;
}

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body?.detail ?? detail;
    } catch {}
    throw new Error(detail);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getPortfolio: () => request<PortfolioStats>("/api/portfolio"),
  getHoldings: () => request<Holding[]>("/api/holdings"),
  addHolding: (data: HoldingCreate) =>
    request<Holding>("/api/holdings", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateHolding: (id: number, data: Partial<HoldingCreate>) =>
    request<Holding>(`/api/holdings/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteHolding: (id: number) =>
    request<void>(`/api/holdings/${id}`, { method: "DELETE" }),
};
