from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from typing import Optional, List
import json
import os
from datetime import datetime

from .models import (
    EvaluationRequest, EvaluationResult, ImprovementRequest, 
    ImprovementResult, APIKeyValidation, RubricCreate, 
    RubricResponse, ResultsFilter
)
from ..database.models import get_db, Evaluation, Rubric, init_db
from ..llm.anthropic_client import AnthropicClient
from ..llm.openai_client import OpenAIClient
from ..llm.gemini_client import GeminiClient
from ..llm.ollama_client import OllamaClient
from ..llm.openrouter_client import OpenRouterClient
from ..core.security import sanitize_input

router = APIRouter(prefix="/api", tags=["api"])

def get_llm_client(provider: str, api_key: str):
    provider_lower = provider.lower()
    
    if provider_lower == "anthropic":
        return AnthropicClient(api_key)
    elif provider_lower == "openai":
        return OpenAIClient(api_key)
    elif provider_lower == "gemini":
        return GeminiClient(api_key)
    elif provider_lower == "ollama":
        return OllamaClient(api_key if api_key else "http://localhost:11434")
    elif provider_lower == "openrouter":
        return OpenRouterClient(api_key)
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported provider: {provider}")

@router.post("/validate-key")
async def validate_api_key(validation: APIKeyValidation):
    import logging
    logger = logging.getLogger(__name__)
    
    logger.info(f"Validating API key for provider: {validation.provider}")
    
    try:
        if not validation.api_key or validation.api_key.strip() == "":
            logger.error("Empty API key provided")
            return {"valid": False, "error": "API key cannot be empty"}
        
        client = get_llm_client(validation.provider, validation.api_key)
        logger.info(f"Created client for provider: {validation.provider}")
        
        is_valid = await client.validate_key()
        logger.info(f"Validation result for {validation.provider}: {is_valid}")
        
        if is_valid:
            return {"valid": True, "provider": validation.provider}
        else:
            return {"valid": False, "error": "API key validation failed - key is invalid or lacks required permissions"}
    except Exception as e:
        logger.error(f"Validation error for {validation.provider}: {str(e)}", exc_info=True)
        return {"valid": False, "error": f"Validation failed: {str(e)}"}

@router.get("/demo-results")
async def get_demo_results():
    demo_file_path = os.path.join(os.path.dirname(__file__), "../../data/demo_results.json")
    
    if not os.path.exists(demo_file_path):
        demo_file_path = "/app/data/demo_results.json"
    
    if not os.path.exists(demo_file_path):
        raise HTTPException(status_code=404, detail="Demo results file not found")
    
    with open(demo_file_path, 'r') as f:
        demo_data = json.load(f)
    
    return {"results": demo_data, "total": len(demo_data)}

@router.post("/evaluate", response_model=dict)
async def evaluate_responses(
    request: EvaluationRequest,
    x_api_key: Optional[str] = Header(None),
    x_provider: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    if not x_api_key or not x_provider:
        raise HTTPException(
            status_code=400,
            detail="API key and provider must be provided in headers (X-API-Key, X-Provider)"
        )
    
    try:
        client = get_llm_client(x_provider, x_api_key)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    if request.rubric_id:
        rubric_obj = db.query(Rubric).filter(Rubric.id == request.rubric_id).first()
        if not rubric_obj:
            raise HTTPException(status_code=404, detail="Rubric not found")
        rubric = {
            "name": rubric_obj.name,
            "criteria": rubric_obj.criteria
        }
    elif request.custom_rubric:
        rubric = request.custom_rubric
    else:
        default_rubric = db.query(Rubric).filter(Rubric.name == "Customer Support").first()
        if not default_rubric:
            raise HTTPException(status_code=500, detail="No default rubric available")
        rubric = {
            "name": default_rubric.name,
            "criteria": default_rubric.criteria
        }
    
    results = []
    total = len(request.responses)
    
    for idx, response_input in enumerate(request.responses):
        try:
            question = sanitize_input(response_input.question)
            response = sanitize_input(response_input.response)
            
            evaluation = await client.evaluate(question, response, rubric)
            
            eval_obj = Evaluation(
                question=question,
                response=response,
                category=response_input.category,
                overall_score=evaluation["overall_score"],
                criteria_scores=evaluation["criteria_scores"],
                critical_issues=evaluation.get("critical_issues", False),
                provider=x_provider
            )
            
            db.add(eval_obj)
            db.commit()
            db.refresh(eval_obj)
            
            all_scores = [e.overall_score for e in db.query(Evaluation).all()]
            if all_scores:
                all_scores.sort()
                percentile = (all_scores.index(eval_obj.overall_score) / len(all_scores)) * 100
                eval_obj.percentile = round(percentile, 2)
                db.commit()
                db.refresh(eval_obj)
            
            results.append({
                "id": eval_obj.id,
                "question": eval_obj.question,
                "response": eval_obj.response,
                "category": eval_obj.category,
                "overall_score": eval_obj.overall_score,
                "criteria_scores": eval_obj.criteria_scores,
                "critical_issues": eval_obj.critical_issues,
                "percentile": eval_obj.percentile,
                "provider": eval_obj.provider,
                "progress": {
                    "current": idx + 1,
                    "total": total,
                    "percentage": round(((idx + 1) / total) * 100, 2)
                }
            })
            
        except Exception as e:
            results.append({
                "error": str(e),
                "question": response_input.question,
                "progress": {
                    "current": idx + 1,
                    "total": total,
                    "percentage": round(((idx + 1) / total) * 100, 2)
                }
            })
    
    return {
        "results": results,
        "total": len(results),
        "successful": len([r for r in results if "error" not in r]),
        "failed": len([r for r in results if "error" in r])
    }

@router.get("/results")
async def get_results(
    min_score: Optional[float] = None,
    max_score: Optional[float] = None,
    category: Optional[str] = None,
    critical_issues_only: Optional[bool] = None,
    provider: Optional[str] = None,
    limit: int = 100,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    query = db.query(Evaluation)
    
    if min_score is not None:
        query = query.filter(Evaluation.overall_score >= min_score)
    if max_score is not None:
        query = query.filter(Evaluation.overall_score <= max_score)
    if category:
        query = query.filter(Evaluation.category == category)
    if critical_issues_only:
        query = query.filter(Evaluation.critical_issues == True)
    if provider:
        query = query.filter(Evaluation.provider == provider)
    
    total = query.count()
    results = query.order_by(Evaluation.created_at.desc()).offset(offset).limit(limit).all()
    
    all_scores = [e.overall_score for e in db.query(Evaluation).all()]
    stats = {
        "total": total,
        "average_score": sum(all_scores) / len(all_scores) if all_scores else 0,
        "min_score": min(all_scores) if all_scores else 0,
        "max_score": max(all_scores) if all_scores else 0,
        "critical_issues_count": db.query(Evaluation).filter(Evaluation.critical_issues == True).count()
    }
    
    return {
        "results": [
            {
                "id": r.id,
                "question": r.question,
                "response": r.response,
                "category": r.category,
                "overall_score": r.overall_score,
                "criteria_scores": r.criteria_scores,
                "critical_issues": r.critical_issues,
                "percentile": r.percentile,
                "provider": r.provider,
                "created_at": r.created_at.isoformat() if r.created_at else None
            }
            for r in results
        ],
        "stats": stats,
        "pagination": {
            "offset": offset,
            "limit": limit,
            "total": total
        }
    }

@router.post("/improve", response_model=ImprovementResult)
async def improve_response(
    request: ImprovementRequest,
    x_api_key: Optional[str] = Header(None),
    x_provider: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    if not x_api_key or not x_provider:
        raise HTTPException(
            status_code=400,
            detail="API key and provider must be provided in headers"
        )
    
    try:
        client = get_llm_client(x_provider, x_api_key)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    if request.rubric_id:
        rubric_obj = db.query(Rubric).filter(Rubric.id == request.rubric_id).first()
        if not rubric_obj:
            raise HTTPException(status_code=404, detail="Rubric not found")
        rubric = {
            "name": rubric_obj.name,
            "criteria": rubric_obj.criteria
        }
    elif request.custom_rubric:
        rubric = request.custom_rubric
    else:
        default_rubric = db.query(Rubric).filter(Rubric.name == "Customer Support").first()
        rubric = {
            "name": default_rubric.name,
            "criteria": default_rubric.criteria
        }
    
    question = sanitize_input(request.question)
    response = sanitize_input(request.response)
    
    improvement = await client.improve(question, response, request.evaluation, rubric)
    
    return ImprovementResult(**improvement)

@router.get("/rubrics", response_model=List[RubricResponse])
async def get_rubrics(db: Session = Depends(get_db)):
    rubrics = db.query(Rubric).all()
    return [
        RubricResponse(
            id=r.id,
            name=r.name,
            description=r.description,
            criteria=r.criteria,
            is_preset=r.is_preset,
            created_at=r.created_at
        )
        for r in rubrics
    ]

@router.post("/rubrics", response_model=RubricResponse)
async def create_rubric(rubric: RubricCreate, db: Session = Depends(get_db)):
    existing = db.query(Rubric).filter(Rubric.name == rubric.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Rubric with this name already exists")
    
    new_rubric = Rubric(
        name=rubric.name,
        description=rubric.description,
        criteria=rubric.criteria,
        is_preset=False
    )
    
    db.add(new_rubric)
    db.commit()
    db.refresh(new_rubric)
    
    return RubricResponse(
        id=new_rubric.id,
        name=new_rubric.name,
        description=new_rubric.description,
        criteria=new_rubric.criteria,
        is_preset=new_rubric.is_preset,
        created_at=new_rubric.created_at
    )

@router.get("/rubrics/{rubric_id}", response_model=RubricResponse)
async def get_rubric(rubric_id: int, db: Session = Depends(get_db)):
    rubric = db.query(Rubric).filter(Rubric.id == rubric_id).first()
    if not rubric:
        raise HTTPException(status_code=404, detail="Rubric not found")
    
    return RubricResponse(
        id=rubric.id,
        name=rubric.name,
        description=rubric.description,
        criteria=rubric.criteria,
        is_preset=rubric.is_preset,
        created_at=rubric.created_at
    )

@router.delete("/rubrics/{rubric_id}")
async def delete_rubric(rubric_id: int, db: Session = Depends(get_db)):
    rubric = db.query(Rubric).filter(Rubric.id == rubric_id).first()
    if not rubric:
        raise HTTPException(status_code=404, detail="Rubric not found")
    
    if rubric.is_preset:
        raise HTTPException(status_code=400, detail="Cannot delete preset rubrics")
    
    db.delete(rubric)
    db.commit()
    
    return {"message": "Rubric deleted successfully"}