"""
routers/analysis.py
Endpoints:  GET  /analysis/eda/{session_id}
            GET  /analysis/dashboard/{session_id}
"""

from fastapi import APIRouter, HTTPException

from models.schemas import DashboardResponse, EDAResponse
from services.data_service import get_clean_df, get_session
from services.dashboard_service import build_dashboard
from services.eda_service import compute_eda

router = APIRouter(prefix="/analysis", tags=["analysis"])


@router.get("/eda/{session_id}", response_model=EDAResponse)
async def get_eda(session_id: str):
    """
    Run full exploratory data analysis on the clean DataFrame:
    numeric summaries, categorical summaries, correlation matrix, histograms.
    """
    df = get_clean_df(session_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return compute_eda(df)


@router.get("/dashboard/{session_id}", response_model=DashboardResponse)
async def get_dashboard(session_id: str):
    """
    Build Chart.js-ready chart data and KPI cards from the clean DataFrame.
    """
    df = get_clean_df(session_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return build_dashboard(df)
