import aiosqlite
import os

# We ensure the database file rests natively inside backend/db/
DB_PATH = os.path.join(os.path.dirname(__file__), "arkengine.db")

async def log_interaction(user_query: str, llm_response: str, subject: str, latency_ms: float, chunks_data: list):
    """
    Safely write the interaction to the SQLite DB asynchronously.
    chunks_data is expected to be a list of dicts:
    [{'chunk_id': '...', 'score': 0.85, 'text': '...'}, ...]
    """
    if not os.path.exists(DB_PATH):
        # Fail gracefully if DB is not setup, though ideally setup_db.py ran.
        return
        
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.cursor()
        
        # 1. Insert interaction log
        await cursor.execute('''
            INSERT INTO logs (user_query, llm_response, subject, latency_ms)
            VALUES (?, ?, ?, ?)
        ''', (user_query, llm_response, subject, latency_ms))
        
        log_id = cursor.lastrowid
        
        # 2. Bulk insert retrieved chunks
        if chunks_data:
            chunk_rows = []
            for chunk in chunks_data:
                chunk_rows.append((log_id, chunk.get('chunk_id'), chunk.get('score'), chunk.get('text')))
                
            await cursor.executemany('''
                INSERT INTO retrieved_chunks (log_id, chunk_id, score, text)
                VALUES (?, ?, ?, ?)
            ''', chunk_rows)
            
        await db.commit()
