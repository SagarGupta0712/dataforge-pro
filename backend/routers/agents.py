"""
routers/agents.py
Endpoints:  POST /agents/run
            POST /agents/run-all
"""

import asyncio

from fastapi import APIRouter, HTTPException

from models.schemas import AgentRequest, AgentResponse
from services.agent_service import run_agent
from services.data_service import get_clean_df, get_session

router = APIRouter(prefix="/agents", tags=["agents"])

VALID_AGENTS = {"feature", "design", "copy", "dash"}


@router.post("/run", response_model=AgentResponse)
async def run_single_agent(body: AgentRequest):
    """
    Run a single named agent (feature | design | copy | dash)
    against the clean DataFrame in the given session.
    """
    if body.agent not in VALID_AGENTS:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown agent '{body.agent}'. Valid: {sorted(VALID_AGENTS)}",
        )

    session = get_session(body.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    df = session.get("clean")
    if df is None or df.empty:
        raise HTTPException(status_code=422, detail="No data in session")

    file_name = session.get("file_name", "data.csv")

    result = await run_agent(
        agent_name=body.agent,
        api_key=body.api_key,
        df=df,
        file_name=file_name,
        extra_context=body.extra_context or "",
    )
    return result


@router.post("/run-all", response_model=list[AgentResponse])
async def run_all_agents(body: AgentRequest):
    """
    Run all four agents in parallel and return a list of responses.
    `body.agent` is ignored — all four run.
    """
    session = get_session(body.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    df = session.get("clean")
    if df is None or df.empty:
        raise HTTPException(status_code=422, detail="No data in session")

    file_name = session.get("file_name", "data.csv")

    tasks = [
        run_agent(agent_name=agent, api_key=body.api_key, df=df, file_name=file_name)
        for agent in ["feature", "design", "copy", "dash"]
    ]
    results = await asyncio.gather(*tasks)
    return list(results)
