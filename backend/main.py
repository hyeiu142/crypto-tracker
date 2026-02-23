from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import random
import models
import schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Crypto Portfolio Tracker API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock price data with realistic base prices
MOCK_BASE_PRICES: dict[str, float] = {
    "BTC": 68000.0,
    "ETH": 3500.0,
    "SOL": 185.0,
    "BNB": 420.0,
    "XRP": 0.62,
    "ADA": 0.58,
    "DOGE": 0.155,
    "AVAX": 38.0,
    "DOT": 8.5,
    "MATIC": 0.95,
    "LINK": 18.0,
    "UNI": 12.0,
    "ATOM": 10.0,
    "LTC": 95.0,
    "BCH": 480.0,
    "NEAR": 7.2,
    "APT": 12.5,
    "OP": 3.8,
    "ARB": 2.1,
    "SUI": 1.9,
}


def get_mock_price(symbol: str) -> float:
    """Return a mock price with slight random variation to simulate live prices."""
    base = MOCK_BASE_PRICES.get(symbol.upper())
    if base is None:
        # For unknown coins, generate a reasonable random price
        base = round(random.uniform(0.01, 500.0), 4)
        MOCK_BASE_PRICES[symbol.upper()] = base
    # Simulate ±3% price movement
    variation = random.uniform(-0.03, 0.03)
    return round(base * (1 + variation), 6)


@app.get("/api/prices/{symbol}")
def get_price(symbol: str):
    price = get_mock_price(symbol.upper())
    return {"symbol": symbol.upper(), "price": price}


@app.get("/api/prices")
def get_all_prices():
    return {sym: round(price * (1 + random.uniform(-0.03, 0.03)), 6)
            for sym, price in MOCK_BASE_PRICES.items()}


@app.post("/api/holdings", response_model=schemas.HoldingOut, status_code=201)
def create_holding(holding: schemas.HoldingCreate, db: Session = Depends(get_db)):
    db_holding = models.Holding(**holding.dict())
    db.add(db_holding)
    db.commit()
    db.refresh(db_holding)
    return db_holding


@app.get("/api/holdings", response_model=list[schemas.HoldingOut])
def list_holdings(db: Session = Depends(get_db)):
    return db.query(models.Holding).order_by(models.Holding.created_at.desc()).all()


@app.get("/api/holdings/{holding_id}", response_model=schemas.HoldingOut)
def get_holding(holding_id: int, db: Session = Depends(get_db)):
    holding = db.query(models.Holding).filter(models.Holding.id == holding_id).first()
    if not holding:
        raise HTTPException(status_code=404, detail="Holding not found")
    return holding


@app.put("/api/holdings/{holding_id}", response_model=schemas.HoldingOut)
def update_holding(
    holding_id: int, data: schemas.HoldingUpdate, db: Session = Depends(get_db)
):
    holding = db.query(models.Holding).filter(models.Holding.id == holding_id).first()
    if not holding:
        raise HTTPException(status_code=404, detail="Holding not found")
    update_data = data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(holding, field, value)
    db.commit()
    db.refresh(holding)
    return holding


@app.delete("/api/holdings/{holding_id}", status_code=204)
def delete_holding(holding_id: int, db: Session = Depends(get_db)):
    holding = db.query(models.Holding).filter(models.Holding.id == holding_id).first()
    if not holding:
        raise HTTPException(status_code=404, detail="Holding not found")
    db.delete(holding)
    db.commit()


@app.get("/api/portfolio", response_model=schemas.PortfolioStats)
def get_portfolio(db: Session = Depends(get_db)):
    holdings = db.query(models.Holding).all()
    enriched = []
    total_value = 0.0
    total_cost = 0.0

    for h in holdings:
        current_price = get_mock_price(h.symbol)
        current_value = current_price * h.amount
        cost_basis = h.buy_price * h.amount
        profit_loss = current_value - cost_basis
        profit_loss_pct = (profit_loss / cost_basis * 100) if cost_basis > 0 else 0.0

        total_value += current_value
        total_cost += cost_basis

        enriched.append(
            schemas.HoldingWithPrice(
                id=h.id,
                symbol=h.symbol,
                amount=h.amount,
                buy_price=h.buy_price,
                created_at=h.created_at,
                updated_at=h.updated_at,
                current_price=current_price,
                current_value=current_value,
                cost_basis=cost_basis,
                profit_loss=profit_loss,
                profit_loss_pct=profit_loss_pct,
            )
        )

    total_pl = total_value - total_cost
    total_pl_pct = (total_pl / total_cost * 100) if total_cost > 0 else 0.0

    return schemas.PortfolioStats(
        total_value=total_value,
        total_cost=total_cost,
        total_profit_loss=total_pl,
        total_profit_loss_pct=total_pl_pct,
        holdings=enriched,
    )


@app.get("/health")
def health():
    return {"status": "ok"}
