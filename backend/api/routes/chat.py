from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from schemas.chat import PromptRequest
from services.llm_service import generate_chat_response

router = APIRouter()

@router.post("/chat")
async def chat_endpoint(request: PromptRequest):
    """
    Endpoint to respond to prompts from the user using the LLM via streaming.
    """
    return StreamingResponse(
        generate_chat_response(request.prompt, request.context, request.marks), 
        media_type="text/plain"
    )
