from typing import Dict, Any
import json

def create_improvement_prompt(
    question: str, 
    response: str, 
    evaluation: Dict[str, Any],
    rubric: Dict[str, Any]
) -> str:
    criteria_feedback = []
    for criterion, data in evaluation["criteria_scores"].items():
        criteria_feedback.append(
            f"{criterion.upper()}: Score {data['score']}/5\n"
            f"Issue: {data['justification']}"
        )
    
    feedback_text = "\n\n".join(criteria_feedback)
    
    prompt = f"""You are an expert at improving customer support responses. Given a response that scored {evaluation['overall_score']}/100, provide specific recommendations and a rewritten version.

ORIGINAL QUESTION:
{question}

ORIGINAL RESPONSE:
{response}

EVALUATION FEEDBACK:
{feedback_text}

CRITICAL ISSUES: {evaluation.get('critical_issues', False)}

RUBRIC CRITERIA:
{json.dumps(rubric['criteria'], indent=2)}

INSTRUCTIONS:
1. Analyze the weaknesses identified in the evaluation
2. Provide 3-5 specific, actionable recommendations for improvement
3. Rewrite the response addressing all issues while maintaining natural tone
4. Estimate the predicted score improvement (realistic increase)

Return your response in the following JSON format:
{{
  "recommendations": [
    "Specific recommendation 1",
    "Specific recommendation 2",
    ...
  ],
  "improved_response": "<rewritten response addressing all issues>",
  "predicted_score": <estimated score after improvements (0-100)>,
  "key_improvements": ["Brief description of main changes made"]
}}

Focus on actionable improvements that directly address the rubric criteria."""

    return prompt