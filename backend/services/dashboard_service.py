"""
dashboard_service.py
Builds KPI cards and Chart.js-ready chart data from a cleaned DataFrame.
"""

from __future__ import annotations

import math
import random

import numpy as np
import pandas as pd

from models.schemas import ChartData, ChartDataset, DashboardResponse, KPI

_COLORS = [
    "rgba(0,212,255,0.7)",
    "rgba(189,147,249,0.7)",
    "rgba(0,230,118,0.7)",
    "rgba(255,183,0,0.7)",
    "rgba(255,71,87,0.7)",
    "rgba(255,184,108,0.7)",
    "rgba(139,233,253,0.7)",
    "rgba(80,250,123,0.7)",
]

_KPI_COLORS = ["cyan", "amber", "green", "purple"]


def _palette(n: int) -> list[str]:
    return [_COLORS[i % len(_COLORS)] for i in range(n)]


def _fmt(val: float) -> str:
    if abs(val) >= 1_000_000:
        return f"{val/1_000_000:.2f}M"
    if abs(val) >= 1_000:
        return f"{val/1_000:.1f}K"
    return f"{val:.2f}"


def build_dashboard(df: pd.DataFrame) -> DashboardResponse:
    num_cols = df.select_dtypes(include="number").columns.tolist()
    cat_cols = [c for c in df.columns if c not in num_cols]
    date_cols = [
        c
        for c in df.columns
        if df[c].dtype == object
        and df[c].dropna().head(20).astype(str).str.match(r"\d{4}-\d{2}").sum() >= 3
    ]

    # ── KPIs
    kpis: list[KPI] = []
    for i, col in enumerate(num_cols[:4]):
        s = df[col].dropna()
        total = float(s.sum())
        avg = float(s.mean())
        kpis.append(
            KPI(
                label=col.replace("_", " ").title(),
                value=_fmt(total),
                sub=f"avg {_fmt(avg)} · {len(s):,} records",
                color=_KPI_COLORS[i % 4],
            )
        )

    charts: list[ChartData] = []

    # ── Chart 1 — Bar: avg numeric by category
    if cat_cols and num_cols:
        cc, nc = cat_cols[0], num_cols[0]
        grouped = (
            df.groupby(cc)[nc]
            .mean()
            .dropna()
            .sort_values(ascending=False)
            .head(10)
        )
        charts.append(
            ChartData(
                id="bar_cat_num",
                type="bar",
                title=f"Avg {nc} by {cc}",
                subtitle="Grouped aggregation",
                labels=[str(k) for k in grouped.index],
                datasets=[
                    ChartDataset(
                        label=f"Avg {nc}",
                        data=[round(float(v), 2) for v in grouped.values],
                        backgroundColor=_palette(len(grouped)),
                        borderColor="transparent",
                    )
                ],
            )
        )

    # ── Chart 2 — Doughnut: category distribution
    if cat_cols:
        cc = cat_cols[0]
        vc = df[cc].value_counts().head(8)
        charts.append(
            ChartData(
                id="pie_cat",
                type="doughnut",
                title=f"{cc} Distribution",
                subtitle="Category breakdown",
                labels=[str(k) for k in vc.index],
                datasets=[
                    ChartDataset(
                        label=cc,
                        data=[int(v) for v in vc.values],
                        backgroundColor=_palette(len(vc)),
                    )
                ],
            )
        )

    # ── Chart 3 — Line: numeric trend over date or index
    if num_cols:
        nc = num_cols[0]
        if date_cols:
            dc = date_cols[0]
            try:
                tmp = df[[dc, nc]].copy()
                tmp[dc] = pd.to_datetime(tmp[dc], errors="coerce")
                tmp = tmp.dropna().set_index(dc).sort_index()
                monthly = tmp[nc].resample("ME").sum()
                labels = [str(d.date()) for d in monthly.index[-18:]]
                data = [round(float(v), 2) for v in monthly.values[-18:]]
            except Exception:
                labels, data = _fallback_trend(df, nc)
        else:
            labels, data = _fallback_trend(df, nc)

        charts.append(
            ChartData(
                id="line_trend",
                type="line",
                title=f"{nc} Trend",
                subtitle="Over time / sequence",
                labels=labels,
                datasets=[
                    ChartDataset(
                        label=nc,
                        data=data,
                        borderColor="rgba(0,212,255,0.9)",
                        backgroundColor="rgba(0,212,255,0.08)",
                    )
                ],
            )
        )

    # ── Chart 4 — Scatter: two numeric columns
    if len(num_cols) >= 2:
        x_col, y_col = num_cols[0], num_cols[1]
        pts = (
            df[[x_col, y_col]]
            .dropna()
            .head(300)
            .rename(columns={x_col: "x", y_col: "y"})
        )
        charts.append(
            ChartData(
                id="scatter_corr",
                type="scatter",
                title=f"{x_col} vs {y_col}",
                subtitle="Scatter correlation",
                datasets=[
                    ChartDataset(
                        label=f"{x_col} / {y_col}",
                        data=[
                            {"x": round(float(r["x"]), 4), "y": round(float(r["y"]), 4)}
                            for _, r in pts.iterrows()
                            if not (math.isnan(r["x"]) or math.isnan(r["y"]))
                        ],
                        backgroundColor="rgba(189,147,249,0.5)",
                    )
                ],
            )
        )

    return DashboardResponse(kpis=kpis, charts=charts)


def _fallback_trend(df: pd.DataFrame, col: str) -> tuple[list, list]:
    step = max(1, len(df) // 30)
    sampled = df[col].iloc[::step].dropna().head(30)
    return [f"#{i+1}" for i in range(len(sampled))], [
        round(float(v), 2) for v in sampled.values
    ]
