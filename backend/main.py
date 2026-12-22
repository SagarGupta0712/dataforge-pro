"""
main.py  —  DataForge FastAPI Backend
Run: uvicorn main:app --reload --port 8000
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.data import router as data_router
from routers.analysis import router as analysis_router
from routers.agents import router as agents_router

app = FastAPI(
    title="DataForge API",
    description="Multi-agent data analytics platform — clean, analyze, and visualize raw data.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ───────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(data_router)
app.include_router(analysis_router)
app.include_router(agents_router)


@app.get("/", tags=["health"])
async def root():
    return {
        "status": "ok",
        "app": "DataForge API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", tags=["health"])
async def health():
    return {"status": "healthy"}
