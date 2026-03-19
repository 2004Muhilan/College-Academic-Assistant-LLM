from qdrant_client import QdrantClient
from qdrant_client.models import Filter, FieldCondition, MatchValue
from sentence_transformers import SentenceTransformer

# Initialize clients
try:
    client = QdrantClient("http://localhost:6333")
    # Using the same highly-compressed model as ingestion
    model = SentenceTransformer("all-MiniLM-L6-v2")
except Exception as e:
    print(f"Warning: RAG dependencies failed to load. Is Qdrant running? {e}")

def get_rag_context(prompt: str, subject: str, top_k: int = 3) -> str:
    """
    Embeds the user prompt, filters by subject, and retrieves top chunks from Qdrant.
    Returns a formatted string of the retrieved passages.
    """
    # Skip RAG completely for General Chat
    if subject == "General Chat" or not subject:
        return None, []
        
    try:
        # Embed user prompt dynamically on CPU
        query_vector = model.encode(prompt).tolist()
        
        # Apply filter based strictly on the selected subject Dropdown
        query_filter = Filter(
            must=[
                FieldCondition(
                    key="subject",
                    match=MatchValue(value=subject)
                )
            ]
        )
        
        # Perform Vector Search
        response = client.query_points(
            collection_name="textbooks",
            query=query_vector,
            query_filter=query_filter,
            limit=top_k,
            score_threshold=0.3  # Only return chunks strictly above this relevance score
        )
        
        if not response.points:
            return "IRRELEVANT", []
            
        # Format the fetched context chunks into a clean prompt string
        context_text = "--- RETRIEVED TEXTBOOK PASSAGES ---\n\n"
        chunks_info = []
        for i, res in enumerate(response.points):
            # Try to grab book_title or chapter for better grounding
            book = res.payload.get("book_title", "Unknown Source")
            text = res.payload.get("text", "")
            context_text += f"[Passage {i+1} from '{book}']:\n{text}\n\n"
            
            # Use the human-readable chunk_id from the original JSON payload, fallback to UUID if missing
            actual_chunk_id = str(res.payload.get("chunk_id", res.id))
            
            chunks_info.append({
                "chunk_id": actual_chunk_id,
                "score": float(res.score),
                "text": text
            })
            
        return context_text, chunks_info
        
    except Exception as e:
        print(f"RAG Retrieval Error: {e}")
        return None, []
