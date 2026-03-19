from pydantic import BaseModel
from typing import Optional

class PromptRequest(BaseModel):
    prompt: str
    context: str
    marks: Optional[str] = None
