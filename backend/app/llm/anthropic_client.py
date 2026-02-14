from .base_client import BaseLLMClient
from anthropic import AsyncAnthropic
from typing import Dict, Any
import json
import httpx

class AnthropicClient(BaseLLMClient):
    def __init__(self, api_key: str):
        super().__init__(api_key)
        http_client = httpx.AsyncClient(
            timeout=60.0,
            limits=httpx.Limits(max_keepalive_connections=5, max_connections=10)
        )
        self.client = AsyncAnthropic(api_key=api_key, http_client=http_client)
        self.model = "claude-3-5-sonnet-20241022"
    
    async def evaluate(self, question: str, response: str, rubric: Dict[str, Any]) -> Dict[str, Any]:
        from ..prompts.evaluation_prompt import create_evaluation_prompt
        
        prompt = create_evaluation_prompt(question, response, rubric)
        
        message = await self.client.messages.create(
            model=self.model,
            max_tokens=2000,
            temperature=0.3,
            messages=[{"role": "user", "content": prompt}]
        )
        
        result_text = message.content[0].text
        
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
        
        message = await self.client.messages.create(
            model=self.model,
            max_tokens=2000,
            temperature=0.7,
            messages=[{"role": "user", "content": prompt}]
        )
        
        result_text = message.content[0].text
        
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
            await self.client.messages.create(
                model=self.model,
                max_tokens=10,
                messages=[{"role": "user", "content": "test"}]
            )
            return True
        except Exception:
            return False