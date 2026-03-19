from openai import AsyncOpenAI
from core.prompts import BASE_SYSTEM_PROMPT, RAG_SYSTEM_PROMPT, MARKS_USER_PROMPT_2, MARKS_USER_PROMPT_16
from services.rag_service import get_rag_context
from db.database import log_interaction
import asyncio
import time

# Initialize OpenAI client to connect to vLLM running on port 8000
vllm_client = AsyncOpenAI(base_url="http://localhost:8000/v1", api_key="not-needed")

async def generate_chat_response(prompt: str, context: str, marks: str = None):
    start_time = time.time()
    
    # Retrieve RAG context from Qdrant (returns None if 'General Chat')
    # Using Top 3 chunks perfectly fits within your 1024 token limit
    rag_passages, chunks_info = get_rag_context(prompt, context, top_k=3)
    
    if rag_passages == "IRRELEVANT":
        ans = "The prompt does not seem relevant to the subject. Could you please provide more information or rephrase your question?"
        yield ans
        
        asyncio.create_task(log_interaction(
            user_query=prompt,
            llm_response=ans,
            subject=context,
            latency_ms=(time.time() - start_time) * 1000.0,
            chunks_data=[]
        ))
        return
    
    # Always establish the baseline persona
    system_prompt = BASE_SYSTEM_PROMPT
    
    if rag_passages:
        # Append strict constraint logic dynamically
        system_prompt += f"\n\n{RAG_SYSTEM_PROMPT}"
        user_prompt = f"{rag_passages}\n\nSubject: {context}\n"
    else:
        user_prompt = f"Context: {context}\n"
         
    user_prompt += f"\nUser Prompt: {prompt}"
    
    # Inject explicit Mark constraints directly into the END of the User Prompt for smaller models
    if rag_passages:
        if marks == "2 Marks":
            user_prompt += f"\n\n{MARKS_USER_PROMPT_2}"
        elif marks == "16 Marks":
            user_prompt += f"\n\n{MARKS_USER_PROMPT_16}"

    try:
        stream = await vllm_client.chat.completions.create(
            model="Qwen/Qwen2-0.5B-Instruct",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.2,
            max_tokens=2000,
            stream=True
        )
        
        full_response = ""
        async for chunk in stream:
            if chunk.choices and chunk.choices[0].delta.content:
                content = chunk.choices[0].delta.content
                full_response += content
                # Stream tokens directly to the frontend
                yield content
                
        # Asynchronously log the finished interaction without blocking the API response
        asyncio.create_task(log_interaction(
            user_query=prompt,
            llm_response=full_response,
            subject=context,
            latency_ms=(time.time() - start_time) * 1000.0,
            chunks_data=chunks_info
        ))
        
    except Exception as e:
        yield f"\n⚠️ Error connecting to vLLM: {str(e)}"
