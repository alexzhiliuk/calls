from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json

from backend.database import init_db, create_manager, get_managers, create_call, get_calls, get_call
from backend.analyzer import analyze, CRITERIA

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    init_db()


class CallCreate(BaseModel):
    manager_id: int
    transcript: str


class ManagerCreate(BaseModel):
    name: str


@app.post("/api/calls")
def api_create_call(body: CallCreate):
    result = analyze(body.transcript)
    criteria_map = {c["key"]: c["name"] for c in CRITERIA}
    scores = [
        {
            "key": s["key"],
            "name": criteria_map.get(s["key"], s["key"]),
            "score": s["score"],
            "comment": s["comment"],
        }
        for s in result["scores"]
    ]
    call_id = create_call(
        manager_id=body.manager_id,
        transcript=body.transcript,
        total_score=result["total_score"],
        summary=result["summary"],
        raw_analysis=json.dumps(result, ensure_ascii=False),
        scores=scores,
    )
    return {
        "call_id": call_id,
        "total_score": result["total_score"],
        "summary": result["summary"],
        "scores": scores,
    }


@app.get("/api/calls")
def api_get_calls():
    return get_calls()


@app.get("/api/calls/{call_id}")
def api_get_call(call_id: int):
    call = get_call(call_id)
    if not call:
        raise HTTPException(status_code=404, detail="Call not found")
    return call


@app.get("/api/managers")
def api_get_managers():
    return get_managers()


@app.post("/api/managers")
def api_create_manager(body: ManagerCreate):
    return create_manager(body.name)
