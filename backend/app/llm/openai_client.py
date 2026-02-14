from .base_client import BaseLLMClient
from openai import AsyncOpenAI
from typing import Dict, Any
import json
import httpx

class OpenAIClient(BaseLLMClient):
    def __init__(self, api_key: str):
        super().__init__(api_key)
        http_client = httpx.AsyncClient(
            timeout=60.0,
            limits=httpx.Limits(max_keepalive_connections=5, max_connections=10)
        )
        self.client = AsyncOpenAI(api_key=api_key, http_client=http_client)
        self.model = "gpt-4-turbo-preview"
    
    async def evaluate(self, question: str, response: str, rubric: Dict[str, Any]) -> Dict[str, Any]:
        from ..prompts.evaluation_prompt import create_evaluation_prompt
        
        prompt = create_evaluation_prompt(question, response, rubric)
        
        completion = await self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        result_text = completion.choices[0].message.content
        result = json.loads(result_text)
        
        overall_score = self.calculate_overall_score(result["criteria_scores"], rubric)
        result["overall_score"] = overall_score
        
        return result
    
    async def improve(self, question: str, response: str, evaluation: Dict[str, Any], rubric: Dict[str, Any]) -> Dict[str, Any]:
        from ..prompts.improvement_prompt import create_improvement_prompt
        
        prompt = create_improvement_prompt(question, response, evaluation, rubric)
        
        completion = await self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            response_format={"type": "json_object"}
        )
        
        result_text = completion.choices[0].message.content
        result = json.loads(result_text)
        
        return result
    
    async def validate_key(self) -> bool:
        try:
            await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": "test"}],
                max_tokens=5
            )
            return True
        except Exception:
            return False