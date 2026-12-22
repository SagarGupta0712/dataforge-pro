"""
routers/data.py
Endpoints:  POST /data/upload
            GET  /data/preview/{session_id}
            POST /data/clean/{session_id}
            GET  /data/stats/{session_id}
"""

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from models.schemas import CleanRequest, CleanResponse, IngestResponse
from services.data_service import (
    apply_operations,
    build_clean_stats,
    build_column_stats,
    df_preview,
    get_clean_df,
    new_session,
    parse_upload,
    set_clean_df,
    set_dataframes,
)

router = APIRouter(prefix="/data", tags=["data"])

MAX_FILE_BYTES = 50 * 1024 * 1024  # 50 MB


@router.post("/upload", response_model=IngestResponse)
async def upload_file(file: UploadFile = File(...)):
    """
    Accept a CSV / Excel / JSON / TSV file, parse it into a DataFrame,
    store it in a new session, and return a preview + column statistics.
    """
    content = await file.read()
    if len(content) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds 50 MB limit")

    try:
        df = parse_upload(content, file.filename or "upload")
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Parse error: {e}")

    if df.empty:
        raise HTTPException(status_code=422, detail="File is empty or could not be parsed")

    session_id = new_session()
    set_dataframes(session_id, df, file.filename or "upload")

    return IngestResponse(
        file_name=file.filename or "upload",
        rows=len(df),
        columns=len(df.columns),
        column_stats=build_column_stats(df),
        preview=df_preview(df, n=10),
        session_id=session_id,
    )


@router.get("/preview/{session_id}")
async def get_preview(session_id: str, n: int = 20):
    """Return the first N rows of the current clean DataFrame."""
    df = get_clean_df(session_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"preview": df_preview(df, n=n), "rows": len(df), "columns": len(df.columns)}


@router.post("/clean/{session_id}", response_model=CleanResponse)
async def clean_data(session_id: str, body: CleanRequest):
    """
    Apply a list of cleaning operations to the session DataFrame.
    Returns before/after stats and a fresh preview.
    """
    df = get_clean_df(session_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Session not found")

    before_stats = build_clean_stats(df)
    cleaned_df, applied = apply_operations(df, body.operations)
    set_clean_df(session_id, cleaned_df)
    after_stats = build_clean_stats(cleaned_df)

    return CleanResponse(
        before=before_stats,
        after=after_stats,
        operations_applied=applied,
        preview=df_preview(cleaned_df, n=10),
    )


@router.get("/stats/{session_id}")
async def get_stats(session_id: str):
    """Return quick dataset statistics for the clean DataFrame."""
    df = get_clean_df(session_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Session not found")
    stats = build_clean_stats(df)
    col_stats = build_column_stats(df)
    return {"stats": stats, "column_stats": col_stats}
