"""
eda_service.py
Computes descriptive statistics, correlations, histograms, and outlier detection.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

from models.schemas import (
    CategoricalSummary,
    CorrelationMatrix,
    EDAResponse,
    HistogramData,
    NumericSummary,
)


def _iqr_outlier_count(series: pd.Series) -> tuple[int, float]:
    q1, q3 = series.quantile(0.25), series.quantile(0.75)
    iqr = q3 - q1
    mask = (series < q1 - 1.5 * iqr) | (series > q3 + 1.5 * iqr)
    count = int(mask.sum())
    pct = round(count / len(series) * 100, 2) if len(series) else 0
    return count, pct


def compute_eda(df: pd.DataFrame) -> EDAResponse:
    num_cols = df.select_dtypes(include="number").columns.tolist()
    cat_cols = [c for c in df.columns if c not in num_cols]

    # ── Numeric summaries
    numeric_summaries: list[NumericSummary] = []
    for col in num_cols:
        s = df[col].dropna()
        if s.empty:
            continue
        outliers, outlier_pct = _iqr_outlier_count(s)
        numeric_summaries.append(
            NumericSummary(
                column=col,
                count=int(s.count()),
                mean=round(float(s.mean()), 4),
                std=round(float(s.std()), 4),
                min=round(float(s.min()), 4),
                q25=round(float(s.quantile(0.25)), 4),
                median=round(float(s.median()), 4),
                q75=round(float(s.quantile(0.75)), 4),
                max=round(float(s.max()), 4),
                outlier_count=outliers,
                outlier_pct=outlier_pct,
            )
        )

    # ── Categorical summaries
    categorical_summaries: list[CategoricalSummary] = []
    for col in cat_cols:
        s = df[col]
        vc = s.value_counts().head(10).to_dict()
        categorical_summaries.append(
            CategoricalSummary(
                column=col,
                unique_count=int(s.nunique()),
                top_values={str(k): int(v) for k, v in vc.items()},
                null_count=int(s.isna().sum()),
            )
        )

    # ── Correlation matrix (numeric only)
    corr_obj: CorrelationMatrix | None = None
    if len(num_cols) >= 2:
        corr_df = df[num_cols].corr()
        matrix = [
            [round(float(v), 4) if not np.isnan(v) else 0 for v in row]
            for row in corr_df.values
        ]
        corr_obj = CorrelationMatrix(columns=num_cols, matrix=matrix)

    # ── Histograms
    histograms: list[HistogramData] = []
    for col in num_cols[:6]:
        s = df[col].dropna()
        if s.empty:
            continue
        counts, bin_edges = np.histogram(s, bins=12)
        histograms.append(
            HistogramData(
                column=col,
                bins=[round(float(e), 4) for e in bin_edges[:-1]],
                frequencies=[int(c) for c in counts],
            )
        )

    return EDAResponse(
        numeric_summaries=numeric_summaries,
        categorical_summaries=categorical_summaries,
        correlation=corr_obj,
        histograms=histograms,
    )
