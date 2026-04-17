from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from services.search import search_employees

app = FastAPI(title="Employee Skill Search API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"status": "ok", "service": "Employee Skill Search API"}


@app.get("/search")
def search(query: str = Query(..., min_length=1, description="Keyword to search for")):
    try:
        results = search_employees(query)
        return {"query": query, "count": len(results), "results": results}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
