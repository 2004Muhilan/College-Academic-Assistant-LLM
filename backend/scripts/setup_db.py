import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "db", "arkengine.db")

def setup_db():
    print(f"Initializing database at: {DB_PATH}")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create logs table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        user_query TEXT,
        llm_response TEXT,
        subject TEXT,
        latency_ms REAL
    )
    ''')
    
    # Create retrieved_chunks table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS retrieved_chunks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        log_id INTEGER,
        chunk_id TEXT,
        score REAL,
        text TEXT,
        FOREIGN KEY (log_id) REFERENCES logs (id)
    )
    ''')
    
    conn.commit()
    conn.close()
    print("Database setup complete!")

if __name__ == "__main__":
    setup_db()
