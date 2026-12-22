"""
agent_service.py
Calls the Anthropic API for four specialized agents:
  - FeatureBot  → data quality & feature engineering
  - DesignBot   → visualization design recommendations
  - CopyBot     → executive narrative & insights
  - DashBot     → dashboard architecture
"""

from __future__ import annotations

import anthropic
import pandas as pd

from models.schemas import AgentResponse

# ─── Agent Personas ────────────────────────────────────────────────────────────

AGENT_PROMPTS: dict[str, str] = {
    "feature": """You are FeatureBot, a senior data quality and feature engineering specialist.
Given a dataset summary, provide a structured analysis covering:
1. **Data Quality Issues** — nulls, outliers, inconsistencies, type mismatches (list with column names)
2. **Cleaning Recommendations** — 3-5 specific, actionable steps (e.g., "Drop rows where 'age' > 120")
3. **Feature Engineering Ideas** — 2-3 new derived columns (e.g., "revenue_per_unit = revenue / quantity")
4. **Normalization Opportunities** — dates, currencies, units
Be specific with column names. Use markdown with bold headers. Max 400 words.""",

    "design": """You are DesignBot, a data visualization and dashboard design specialist.
Given a dataset summary, recommend:
1. **Recommended Chart Types** — for each key column, specify the best chart and why
2. **Color Strategy** — palette theme appropriate for the data domain
3. **Layout Configuration** — optimal grid/card arrangement for a dashboard
4. **Interactivity Suggestions** — filters, drill-downs, or hover states to add
Keep it actionable and specific. Max 300 words.""",

    "copy": """You are CopyBot, an expert data analyst and business writer.
Generate an executive-ready data story with:
1. **Headline Insight** — the single most important finding in 1-2 sentences
2. **Key Metrics** — 4 bullet points with specific numbers from the data
3. **Notable Patterns** — 2-3 observations about trends, distributions, or anomalies
4. **Recommendations** — 3 actionable next steps for the business
Write in professional, jargon-free business language. Be specific with numbers. Max 350 words.""",

    "dash": """You are DashBot, a dashboard architecture specialist.
Given the dataset, specify:
1. **KPI Cards** — exactly 4 headline numbers to surface (column name, aggregation method, label)
2. **Primary Charts** — 4 charts with: type, x-axis, y-axis, aggregation, and business question it answers
3. **Filter Controls** — which columns should be filter dropdowns or date pickers
4. **Data Refresh Strategy** — how often this dashboard should update and why
Be precise and technical. Max 300 words.""",
}


def _build_data_summary(df: pd.DataFrame, file_name: str) -> str:
    num_cols = df.select_dtypes(include="number").columns.tolist()
    cat_cols = [c for c in df.columns if c not in num_cols]

    lines = [
        f"File: {file_name}",
        f"Rows: {len(df):,}",
        f"Columns: {len(df.columns)} ({len(num_cols)} numeric, {len(cat_cols)} categorical)",
        f"Total nulls: {int(df.isna().sum().sum())}",
        f"Duplicate rows: {int(df.duplicated().sum())}",
        "",
        "=== NUMERIC COLUMNS ===",
    ]
    for col in num_cols:
        s = df[col].dropna()
        if s.empty:
            continue
        lines.append(
            f"  {col}: mean={s.mean():.2f}, min={s.min():.2f}, max={s.max():.2f}, "
            f"nulls={int(df[col].isna().sum())}"
        )

    lines.append("")
    lines.append("=== CATEGORICAL COLUMNS ===")
    for col in cat_cols:
        vc = df[col].value_counts().head(5)
        lines.append(
            f"  {col}: {df[col].nunique()} unique values, top={list(vc.index[:3])}, "
            f"nulls={int(df[col].isna().sum())}"
        )

    lines.append("")
    lines.append("=== SAMPLE ROW ===")
    if not df.empty:
        sample = df.iloc[0].to_dict()
        for k, v in list(sample.items())[:10]:
            lines.append(f"  {k}: {v}")

    return "\n".join(lines)


async def run_agent(
    agent_name: str,
    api_key: str,
    df: pd.DataFrame,
    file_name: str,
    extra_context: str = "",
) -> AgentResponse:
    system_prompt = AGENT_PROMPTS.get(agent_name)
    if not system_prompt:
        return AgentResponse(agent=agent_name, status="error", output=f"Unknown agent: {agent_name}")

    data_summary = _build_data_summary(df, file_name)
    user_message = f"Dataset Summary:\n\n{data_summary}"
    if extra_context:
        user_message += f"\n\nAdditional context: {extra_context}"

    try:
        client = anthropic.Anthropic(api_key=api_key)
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            system=system_prompt,
            messages=[{"role": "user", "content": user_message}],
        )
        output = message.content[0].text
        return AgentResponse(agent=agent_name, status="done", output=output)

    except anthropic.AuthenticationError:
        return AgentResponse(
            agent=agent_name,
            status="error",
            output="Authentication failed — check your Anthropic API key.",
        )
    except Exception as e:
        return AgentResponse(agent=agent_name, status="error", output=f"Agent error: {str(e)}")
