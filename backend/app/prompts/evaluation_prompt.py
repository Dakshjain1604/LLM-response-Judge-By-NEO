from typing import Dict, Any
import json

def create_evaluation_prompt(question: str, response: str, rubric: Dict[str, Any]) -> str:
    criteria_descriptions = []
    for criterion, details in rubric["criteria"].items():
        scale_desc = "\n".join([f"  {score}: {desc}" for score, desc in details["scale"].items()])
        criteria_descriptions.append(
            f"{criterion.upper()} (Weight: {details['weight']}%):\n"
            f"Description: {details['description']}\n"
            f"Scale:\n{scale_desc}"
        )
    
    criteria_text = "\n\n".join(criteria_descriptions)
    
    prompt = f"""You are an expert evaluator assessing customer support response quality. Evaluate the following response against the provided rubric.

CUSTOMER QUESTION:
{question}

AGENT RESPONSE:
{response}

EVALUATION RUBRIC:
{criteria_text}

INSTRUCTIONS:
1. Evaluate the response against EACH criterion in the rubric
2. For each criterion, provide:
   - A score from 1-5 based on the scale definitions
   - A detailed justification explaining why you gave that score
3. Identify if there are any CRITICAL ISSUES (response is in bottom 10% quality - severely inadequate, harmful, or completely unhelpful)

Return your evaluation in the following JSON format:
{{
  "criteria_scores": {{
    "criterion_name": {{
      "score": <1-5>,
      "justification": "<detailed explanation>"
    }},
    ...
  }},
  "critical_issues": <true/false>
}}

Be objective, fair, and detailed in your justifications. The overall score will be calculated automatically based on weighted criteria scores."""

    return prompt

def create_batch_evaluation_prompt(responses: list, rubric: Dict[str, Any]) -> str:
    return f"""Evaluate multiple responses using this rubric: {json.dumps(rubric)}
    
Responses to evaluate:
{json.dumps(responses, indent=2)}

Return JSON array of evaluations."""