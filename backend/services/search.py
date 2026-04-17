from __future__ import annotations

import re
from typing import List, Dict, Any, Iterable
from db.supabase_client import get_client

TABLE_NAME = "EmpSkillSet"

SKILL_WEIGHT = 3
HOBBIE_WEIGHT = 3  # column in DB: "hobbie" (varchar)
PROJECT_WEIGHT = 2
PROJ_DESC_WEIGHT = 1

# Common filler words that should not affect matching.
# Keep this intentionally small/safe for a hackathon so we don't drop meaningful terms.
STOPWORDS = {
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "about",
    "be",
    "by",
    "can",
    "do",
    "for",
    "from",
    "get",
    "give",
    "how",
    "i",
    "in",
    "into",
    "is",
    "it",
    "know",
    "me",
    "need",
    "of",
    "on",
    "or",
    "please",
    "something",
    "tell",
    "that",
    "the",
    "this",
    "to",
    "want",
    "what",
    "with",
    "you",
    "your",
}

WORD_RE = re.compile(r"[a-z0-9+#.\-]{2,}", re.IGNORECASE)


def _safe_lower(value: Any) -> str:
    if value is None:
        return ""
    return str(value).lower()


def _tokenize_query(query: str) -> List[str]:
    """
    Turn a natural-language query into searchable keywords.

    Example:
      "I need to know something about Java and Spring Boot"
        -> ["java", "spring", "boot"]
    """
    tokens = [m.group(0).lower() for m in WORD_RE.finditer(query or "")]
    filtered: List[str] = []
    seen = set()
    for t in tokens:
        if t in STOPWORDS:
            continue
        if t in seen:
            continue
        seen.add(t)
        filtered.append(t)
    return filtered


def _any_contains(haystack: str, needles: Iterable[str]) -> bool:
    for n in needles:
        if n and n in haystack:
            return True
    return False


def _score_row(row: Dict[str, Any], keywords: List[str], fallback_query: str) -> int:
    """
    Score an employee row based on whether any keyword appears in each field.
    This keeps scoring stable for long sentences and avoids over-rewarding extra filler tokens.
    """
    score = 0
    skill = _safe_lower(row.get("skillSet"))
    # Supabase returns JSON keys matching column names (e.g. "hobbie")
    hobbie = _safe_lower(row.get("hobbie") or row.get("hobby") or "")
    project = _safe_lower(row.get("project"))
    proj_desc = _safe_lower(row.get("projDesc"))
    needles = keywords or [fallback_query]

    if _any_contains(skill, needles):
        score += SKILL_WEIGHT
    if _any_contains(hobbie, needles):
        score += HOBBIE_WEIGHT
    if _any_contains(project, needles):
        score += PROJECT_WEIGHT
    if _any_contains(proj_desc, needles):
        score += PROJ_DESC_WEIGHT
    return score


def search_employees(query: str) -> List[Dict[str, Any]]:
    """Fetch all rows from EmpSkillSet and return matches ranked by score."""
    if not query or not query.strip():
        return []

    q = query.strip().lower()
    keywords = _tokenize_query(q)
    client = get_client()

    response = client.table(TABLE_NAME).select("*").execute()
    rows: List[Dict[str, Any]] = response.data or []

    scored = []
    for row in rows:
        score = _score_row(row, keywords, q)
        if score > 0:
            scored.append({**row, "score": score})

    scored.sort(key=lambda r: r["score"], reverse=True)
    return scored
