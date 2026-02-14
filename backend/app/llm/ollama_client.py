from .base_client import BaseLLMClient
import aiohttp
from typing import Dict, Any
import json

class OllamaClient(BaseLLMClient):
    def __init__(self, base_url: str = "http://localhost:11434"):
        super().__init__("")
        self.base_url = base_url
        self.model = "llama2"
    
    async def evaluate(self, question: str, response: str, rubric: Dict[str, Any]) -> Dict[str, Any]:
        from ..prompts.evaluation_prompt import create_evaluation_prompt
        
        prompt = create_evaluation_prompt(question, response, rubric)
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.base_url}/api/generate",
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.3
                    }
                }
            ) as resp:
                data = await resp.json()
                result_text = data["response"]
        
        try:
            result = json.loads(result_text)
        except json.JSONDecodeError:
            start = result_text.find('{')
            end = result_text.rfind('}') + 1
            if start != -1 and end > start:
                result = json.loads(result_text[start:end])
            else:
                raise ValueError("Could not parse LLM response as JSON")
        
        overall_score = self.calculate_overall_score(result["criteria_scores"], rubric)
        result["overall_score"] = overall_score
        
        return result
    
    async def improve(self, question: str, response: str, evaluation: Dict[str, Any], rubric: Dict[str, Any]) -> Dict[str, Any]:
        from ..prompts.improvement_prompt import create_improvement_prompt
        
        prompt = create_improvement_prompt(question, response, evaluation, rubric)
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{self.base_url}/api/generate",
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.7
                    }
                }
            ) as resp:
                data = await resp.json()
                result_text = data["response"]
        
        try:
            result = json.loads(result_text)
        except json.JSONDecodeError:
            start = result_text.find('{')
            end = result_text.rfind('}') + 1
            if start != -1 and end > start:
                result = json.loads(result_text[start:end])
            else:
                raise ValueError("Could not parse LLM response as JSON")
        
        return result
    
    async def validate_key(self) -> bool:
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{self.base_url}/api/tags") as resp:
                    return resp.status == 200
        except Exception:
            return False