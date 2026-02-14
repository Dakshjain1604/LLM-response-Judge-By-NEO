from .base_client import BaseLLMClient
from openai import AsyncOpenAI
from typing import Dict, Any
import json
import httpx

class OpenRouterClient(BaseLLMClient):
    def __init__(self, api_key: str):
        super().__init__(api_key)
        http_client = httpx.AsyncClient(
            timeout=60.0,
            limits=httpx.Limits(max_keepalive_connections=5, max_connections=10)
        )
        self.client = AsyncOpenAI(
            api_key=api_key,
            base_url="https://openrouter.ai/api/v1",
            http_client=http_client
        )
        self.model = "anthropic/claude-3.5-sonnet"
    
    async def evaluate(self, question: str, response: str, rubric: Dict[str, Any]) -> Dict[str, Any]:
        from ..prompts.evaluation_prompt import create_evaluation_prompt
        
        prompt = create_evaluation_prompt(question, response, rubric)
        
        completion = await self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3
        )
        
        result_text = completion.choices[0].message.content
        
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
        
        completion = await self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7
        )
        
        result_text = completion.choices[0].message.content
        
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
            await self.client.chat.completions.create(
                model=self.model,
                messages=[{"role": "user", "content": "test"}],
                max_tokens=5
            )
            return True
        except Exception as e:
            import logging
            logging.getLogger(__name__).error(f"OpenRouter validation failed: {str(e)}")
            return False