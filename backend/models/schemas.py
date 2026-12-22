from pydantic import BaseModel
from typing import Any, Optional


# ─── Upload / Ingest ───────────────────────────────────────────────────────────

class ColumnStat(BaseModel):
    name: str
    dtype: str
    null_count: int
    null_pct: float
    unique_count: int
    sample_values: list[Any]


class IngestResponse(BaseModel):
    file_name: str
    rows: int
    columns: int
    column_stats: list[ColumnStat]
    preview: list[dict]          # first 10 rows


# ─── Clean ─────────────────────────────────────────────────────────────────────

class CleanRequest(BaseModel):
    operations: list[str]        # e.g. ["remove_duplicates", "fill_nulls_mean", "trim_strings"]
    session_id: str


class CleanStats(BaseModel):
    total_rows: int
    null_count: int
    duplicate_count: int
    column_count: int


class CleanResponse(BaseModel):
    before: CleanStats
    after: CleanStats
    operations_applied: list[str]
    preview: list[dict]


# ─── EDA ───────────────────────────────────────────────────────────────────────

class NumericSummary(BaseModel):
    column: str
    count: int
    mean: float
    std: float
    min: float
    q25: float
    median: float
    q75: float
    max: float
    outlier_count: int
    outlier_pct: float


class CategoricalSummary(BaseModel):
    column: str
    unique_count: int
    top_values: dict[str, int]
    null_count: int


class CorrelationMatrix(BaseModel):
    columns: list[str]
    matrix: list[list[float]]


class HistogramData(BaseModel):
    column: str
    bins: list[float]
    frequencies: list[int]


class EDAResponse(BaseModel):
    numeric_summaries: list[NumericSummary]
    categorical_summaries: list[CategoricalSummary]
    correlation: Optional[CorrelationMatrix]
    histograms: list[HistogramData]


# ─── Dashboard ─────────────────────────────────────────────────────────────────

class KPI(BaseModel):
    label: str
    value: str
    sub: str
    color: str                   # "cyan" | "amber" | "green" | "purple"


class ChartDataset(BaseModel):
    label: str
    data: list[Any]
    backgroundColor: Optional[Any] = None
    borderColor: Optional[str] = None


class ChartData(BaseModel):
    id: str
    type: str                    # "bar" | "line" | "doughnut" | "scatter"
    title: str
    subtitle: str
    labels: Optional[list[str]] = None
    datasets: list[ChartDataset]


class DashboardResponse(BaseModel):
    kpis: list[KPI]
    charts: list[ChartData]


# ─── Agents ────────────────────────────────────────────────────────────────────

class AgentRequest(BaseModel):
    agent: str                   # "feature" | "design" | "copy" | "dash"
    api_key: str
    session_id: str
    extra_context: Optional[str] = None


class AgentResponse(BaseModel):
    agent: str
    status: str                  # "done" | "error"
    output: str
