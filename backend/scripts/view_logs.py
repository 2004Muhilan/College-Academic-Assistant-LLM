import sqlite3
import os
import argparse
import textwrap

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "db", "arkengine.db")

def view_logs(limit=10):
    if not os.path.exists(DB_PATH):
        print("Database not found! Run setup_db.py first.")
        return
        
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Fetch logs
    cursor.execute('''
        SELECT id, timestamp, subject, latency_ms, user_query, llm_response
        FROM logs
        ORDER BY timestamp DESC
        LIMIT ?
    ''', (limit,))
    
    rows = cursor.fetchall()
    if not rows:
        print("No logs found.")
        return
        
    print(f"\n=== LATEST {len(rows)} ARKENGINE LOGS ===")
    
    for row in rows:
        log_id, timestamp, subject, latency, query, response = row
        print(f"\n{'='*80}")
        print(f"Log ID:  {log_id}    |    Date: {timestamp}")
        
        lat_str = f"{latency:.1f}ms" if latency else "N/A"
        print(f"Subject: {subject} |    Latency: {lat_str}")
        print(f"{'-'*80}")
        
        print(f"USER QUERY:\n{textwrap.fill(str(query), width=80)}\n")
        print(f"LLM RESPONSE:\n{textwrap.fill(str(response), width=80)}\n")
        
        # Fetch actual chunk IDs
        cursor.execute("SELECT chunk_id, score FROM retrieved_chunks WHERE log_id = ?", (log_id,))
        chunks = cursor.fetchall()
        
        print("RETRIEVED CHUNKS:")
        if chunks:
            for i, (c_id, score) in enumerate(chunks, 1):
                # Check formatting safely
                s_str = f"{score:.3f}" if score else "N/A"
                print(f"  {i}. ID: {c_id}    (Relevance Score: {s_str})")
        else:
            print("  [None / RAG Bypassed / Irrelevant Guardrail Hit]")
            
    print(f"{'='*80}\n")
    conn.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="View ArkEngine API logs in full block format.")
    parser.add_argument("-n", "--limit", type=int, default=10, help="Number of records to show (default: 10)")
    args = parser.parse_args()
    view_logs(args.limit)
