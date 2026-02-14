from .base_client import BaseLLMClient
import google.generativeai as genai
from typing import Dict, Any
import json

class GeminiClient(BaseLLMClient):
    def __init__(self, api_key: str):
        super().__init__(api_key)
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-pro')
    
    async def evaluate(self, question: str, response: str, rubric: Dict[str, Any]) -> Dict[str, Any]:
        from ..prompts.evaluation_prompt import create_evaluation_prompt
        
        prompt = create_evaluation_prompt(question, response, rubric)
        
        generation_config = {
            'temperature': 0.3,
            'max_output_tokens': 2000,
        }
        
        response_obj = await self.model.generate_content_async(
            prompt,
            generation_config=generation_config
        )
        
        result_text = response_obj.text
        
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
        
        generation_config = {
            'temperature': 0.7,
            'max_output_tokens': 2000,
        }
        
        response_obj = await self.model.generate_content_async(
            prompt,
            generation_config=generation_config
        )
        
        result_text = response_obj.text
        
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
            await self.model.generate_content_async("test")
            return True
        except Exception:
            return False