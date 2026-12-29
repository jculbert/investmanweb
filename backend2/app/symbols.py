from typing import Any

from fastapi import APIRouter, Depends, Query, HTTPException, Body, Response
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session
from sqlalchemy import insert, select, cast, Float, update, delete, or_
from sqlalchemy.exc import IntegrityError
from app.database import get_db

from app.main import app, get_table_or_404, coerce_pk, get_single_pk_column, sanitize_payload, serialize_row, RecordPayload

router = APIRouter()

@app.get("/symbols/")
@app.get("/symbols")
def get_symbols(
    symbol: str | None = Query(default=None, min_length=1),
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[dict[str, Any]]:
    table = get_table_or_404("symbols_symbol")
    symbol_columns = [
        table.c.name,
        cast(table.c.last_price, Float).label("last_price"),
        table.c.last_price_date,
        table.c.description,
        table.c.notes,
        table.c.reviewed_date,
        table.c.review_result,
        table.c.sector,
    ]
    stmt = select(*symbol_columns).order_by(table.c.name.asc()).limit(limit).offset(offset)
    rows = db.execute(stmt).mappings().all()
    return rows

@app.put("/symbols/{record_id}/")
@app.put("/symbols/{record_id}")
def put_symbol(
    record_id: str, payload: Any = Body(...), db: Session = Depends(get_db)
) -> dict[str, Any]:
    table = get_table_or_404("symbols_symbol")

    try:
        _name = coerce_pk(table.c.name, record_id)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    # support both wrapped payloads (RecordPayload with `.data`) and
    # bare JSON objects sent directly in the request body
    body_data = getattr(payload, "data", None) if not isinstance(payload, dict) else payload
    if body_data is None and hasattr(payload, "__dict__"):
        body_data = getattr(payload, "__dict__", None)
    values = sanitize_payload(table, body_data)

    if table.c.name.name in values and values[table.c.name.name] != _name:
        raise HTTPException(status_code=422, detail="Changing primary key is not supported")
    
    try:
        result = db.execute(update(table).where(table.c.name == _name).values(**values))
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail=str(exc.orig)) from exc

    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Record not found")

    stmt = select(table).where(table.c.name == _name)
    updated = db.execute(stmt).mappings().first()
    return updated
