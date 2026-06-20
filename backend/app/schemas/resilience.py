from typing import List

from pydantic import BaseModel


class TrendPoint(BaseModel):
    date: str
    score: int


class ResilienceScore(BaseModel):
    score: int
    streak: int
    trend: List[TrendPoint]
