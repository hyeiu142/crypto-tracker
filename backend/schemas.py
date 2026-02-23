from pydantic import BaseModel, Field, validator
from datetime import datetime
from typing import Optional


class HoldingCreate(BaseModel):
    symbol: str = Field(..., min_length=1, max_length=20)
    amount: float = Field(..., gt=0)
    buy_price: float = Field(..., gt=0)

    @validator("symbol")
    def symbol_upper(cls, v):
        return v.upper().strip()


class HoldingUpdate(BaseModel):
    amount: Optional[float] = Field(None, gt=0)
    buy_price: Optional[float] = Field(None, gt=0)


class HoldingOut(BaseModel):
    id: int
    symbol: str
    amount: float
    buy_price: float
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class HoldingWithPrice(HoldingOut):
    current_price: float
    current_value: float
    cost_basis: float
    profit_loss: float
    profit_loss_pct: float


class PortfolioStats(BaseModel):
    total_value: float
    total_cost: float
    total_profit_loss: float
    total_profit_loss_pct: float
    holdings: list[HoldingWithPrice]
