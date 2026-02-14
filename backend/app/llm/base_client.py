from abc import ABC, abstractmethod
from typing import Dict, Any

class BaseLLMClient(ABC):
    def __init__(self, api_key: str):
        self.api_key = api_key
    
    @abstractmethod
    async def evaluate(self, question: str, response: str, rubric: Dict[str, Any]) -> Dict[str, Any]:
        pass
    
    @abstractmethod
    async def improve(self, question: str, response: str, evaluation: Dict[str, Any], rubric: Dict[str, Any]) -> Dict[str, Any]:
        pass
    
    @abstractmethod
    async def validate_key(self) -> bool:
        pass
    
    def calculate_overall_score(self, criteria_scores: Dict[str, Dict], rubric: Dict[str, Any]) -> float:
        total_weighted_score = 0
        total_weight = 0
        
        for criterion, data in criteria_scores.items():
            if criterion in rubric["criteria"]:
                weight = rubric["criteria"][criterion]["weight"]
                score = data["score"]
                total_weighted_score += (score / 5) * weight
                total_weight += weight
        
        if total_weight == 0:
            return 0
        
        return round((total_weighted_score / total_weight) * 100, 2)