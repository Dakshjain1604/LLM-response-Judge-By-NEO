from fastapi import HTTPException, Header
from typing import Optional

async def validate_api_key(
    x_api_key: Optional[str] = Header(None),
    provider: Optional[str] = Header(None)
) -> dict:
    if not x_api_key or not provider:
        raise HTTPException(
            status_code=400,
            detail="API key and provider are required in headers"
        )
    
    return {
        "api_key": x_api_key,
        "provider": provider
    }

def sanitize_input(text: str, max_length: int = 10000) -> str:
    if not text:
        return ""
    
    text = text.strip()
    
    if len(text) > max_length:
        text = text[:max_length]
    
    return text