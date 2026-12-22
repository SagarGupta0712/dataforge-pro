"""
data_service.py
Handles all DataFrame operations: ingest, clean, session management.
"""

from __future__ import annotations

import io
import json
import uuid
from typing import Optional

import numpy as np
import pandas as pd

from models.schemas import (
    CleanStats,
    ColumnStat,
)

# ─── In-Memory Session Store ───────────────────────────────────────────────────
# Stores raw + clean DataFrames keyed by session_id.
# Replace with Redis / database for production multi-user deployments.

_sessions: dict[str, dict] = {}


def new_session() -> str:
    sid = str(uuid.uuid4())
    _sessions[sid] = {"raw": None, "clean": None, "file_name": ""}
    return sid


def get_session(session_id: str) -> Optional[dict]:
    return _sessions.get(session_id)


def set_dataframes(session_id: str, df: pd.DataFrame, file_name: str) -> None:
    _sessions[session_id] = {
        "raw": df.copy(),
        "clean": df.copy(),
        "file_name": file_name,
    }


def get_clean_df(session_id: str) -> Optional[pd.DataFrame]:
    s = _sessions.get(session_id)
    return s["clean"] if s else None


def set_clean_df(session_id: str, df: pd.DataFrame) -> None:
    if session_id in _sessions:
        _sessions[session_id]["clean"] = df.copy()


# ─── Ingest ────────────────────────────────────────────────────────────────────

def parse_upload(content: bytes, filename: str) -> pd.DataFrame:
    ext = filename.rsplit(".", 1)[-1].lower()
    if ext == "csv":
        return pd.read_csv(io.BytesIO(content))
    if ext == "tsv":
        return pd.read_csv(io.BytesIO(content), sep="\t")
    if ext in ("xlsx", "xls"):
        return pd.read_excel(io.BytesIO(content))
    if ext == "json":
        data = json.loads(content)
        return pd.DataFrame(data if isinstance(data, list) else [data])
    raise ValueError(f"Unsupported file type: .{ext}")


def build_column_stats(df: pd.DataFrame) -> list[ColumnStat]:
    stats = []
    for col in df.columns:
        series = df[col]
        null_count = int(series.isna().sum())
        sample = series.dropna().head(5).tolist()
        stats.append(
            ColumnStat(
                name=col,
                dtype=str(series.dtype),
                null_count=null_count,
                null_pct=round(null_count / len(df) * 100, 2) if len(df) else 0,
                unique_count=int(series.nunique()),
                sample_values=[str(v) for v in sample],
            )
        )
    return stats


def df_preview(df: pd.DataFrame, n: int = 10) -> list[dict]:
    return df.head(n).replace({np.nan: None}).to_dict(orient="records")


def build_clean_stats(df: pd.DataFrame) -> CleanStats:
    null_count = int(df.isna().sum().sum())
    dup_count = int(df.duplicated().sum())
    return CleanStats(
        total_rows=len(df),
        null_count=null_count,
        duplicate_count=dup_count,
        column_count=len(df.columns),
    )


# ─── Cleaning Operations ───────────────────────────────────────────────────────

def apply_operations(df: pd.DataFrame, operations: list[str]) -> tuple[pd.DataFrame, list[str]]:
    applied: list[str] = []
    df = df.copy()

    for op in operations:
        if op == "remove_duplicates":
            before = len(df)
            df = df.drop_duplicates()
            applied.append(f"Removed {before - len(df)} duplicate rows")

        elif op == "fill_nulls_mean":
            num_cols = df.select_dtypes(include="number").columns
            for col in num_cols:
                if df[col].isna().any():
                    mean_val = df[col].mean()
                    df[col] = df[col].fillna(round(mean_val, 4))
            applied.append("Filled numeric nulls with column mean")

        elif op == "fill_nulls_median":
            num_cols = df.select_dtypes(include="number").columns
            for col in num_cols:
                if df[col].isna().any():
                    df[col] = df[col].fillna(df[col].median())
            applied.append("Filled numeric nulls with column median")

        elif op == "drop_null_rows":
            before = len(df)
            df = df.dropna()
            applied.append(f"Dropped {before - len(df)} rows containing nulls")

        elif op == "trim_strings":
            for col in df.select_dtypes(include="object").columns:
                df[col] = df[col].str.strip()
            applied.append("Trimmed whitespace from all text columns")

        elif op == "normalize_dates":
            for col in df.columns:
                if df[col].dtype == object:
                    sample = df[col].dropna().head(20).astype(str)
                    date_like = sample.str.match(r"\d{1,4}[-/]\d{1,2}[-/]\d{1,4}").sum()
                    if date_like >= 3:
                        try:
                            df[col] = pd.to_datetime(df[col], errors="coerce").dt.strftime(
                                "%Y-%m-%d"
                            )
                            applied.append(f"Normalized dates in '{col}'")
                        except Exception:
                            pass

        elif op == "fix_outliers_cap":
            num_cols = df.select_dtypes(include="number").columns
            for col in num_cols:
                q1, q3 = df[col].quantile(0.25), df[col].quantile(0.75)
                iqr = q3 - q1
                lower, upper = q1 - 3 * iqr, q3 + 3 * iqr
                df[col] = df[col].clip(lower=lower, upper=upper)
            applied.append("Capped extreme outliers (3×IQR) in all numeric columns")

        elif op == "lowercase_text":
            for col in df.select_dtypes(include="object").columns:
                df[col] = df[col].str.lower()
            applied.append("Lowercased all text columns")

    return df, applied
