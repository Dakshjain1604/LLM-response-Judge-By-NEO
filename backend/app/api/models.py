from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class ResponseInput(BaseModel):
    question: str = Field(..., min_length=1)
    response: str = Field(..., min_length=1)
    category: Optional[str] = None

class EvaluationRequest(BaseModel):
    responses: List[ResponseInput]
    rubric_id: Optional[int] = None
    custom_rubric: Optional[Dict[str, Any]] = None

class EvaluationResult(BaseModel):
    id: Optional[int] = None
    question: str
    response: str
    category: Optional[str]
    overall_score: float
    criteria_scores: Dict[str, Any]
    critical_issues: bool
    percentile: Optional[float]
    provider: str
    created_at: Optional[datetime] = None

class ImprovementRequest(BaseModel):
    question: str
    response: str
    evaluation: Dict[str, Any]
    rubric_id: Optional[int] = None
    custom_rubric: Optional[Dict[str, Any]] = None

class ImprovementResult(BaseModel):
    recommendations: List[str]
    improved_response: str
    predicted_score: float
    key_improvements: List[str]

class APIKeyValidation(BaseModel):
    provider: str
    api_key: str

class RubricCreate(BaseModel):
    name: str
    description: Optional[str] = None
    criteria: Dict[str, Any]

class RubricResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    criteria: Dict[str, Any]
    is_preset: bool
    created_at: datetime

class ResultsFilter(BaseModel):
    min_score: Optional[float] = None
    max_score: Optional[float] = None
    category: Optional[str] = None
    critical_issues_only: Optional[bool] = None
    provider: Optional[str] = None
    limit: Optional[int] = 100
    offset: Optional[int] = 0