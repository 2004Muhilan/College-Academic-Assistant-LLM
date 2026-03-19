import os
import json
import uuid
from pathlib import Path
from qdrant_client import QdrantClient
from qdrant_client.models import VectorParams, Distance, PointStruct
from sentence_transformers import SentenceTransformer

# Setup Paths relative to this script
BASE_DIR = Path(__file__).resolve().parent.parent
CHUNKS_DIR = BASE_DIR / "book_chunks"
COLLECTION_NAME = "textbooks"
BATCH_SIZE = 100

def main():
    print("Initializing Qdrant Client...")
    # Make sure Qdrant is running on Docker first!
    try:
        client = QdrantClient("http://localhost:6333")
    except Exception as e:
        print(f"Failed to connect to Qdrant. Is it running via Docker? Error: {e}")
        return

    print("Loading Embedding Model (all-MiniLM-L6-v2) on CPU...")
    # This generates 384-dimensional embeddings, heavily optimized for speed/RAM
    model = SentenceTransformer("all-MiniLM-L6-v2")
    VECTOR_SIZE = 384

    # Check if collection exists
    if not client.collection_exists(collection_name=COLLECTION_NAME):
        print(f"Creating collection '{COLLECTION_NAME}'...")
        client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(
                size=VECTOR_SIZE,
                distance=Distance.COSINE,
                on_disk=True  # Important optimization for laptops
            )
        )
    else:
        print(f"Collection '{COLLECTION_NAME}' already exists. We will append new data into it.")

    # Find all json files
    json_files = list(CHUNKS_DIR.glob("*.json"))
    if not json_files:
        print(f"No .json files found in {CHUNKS_DIR}")
        return

    print(f"Found {len(json_files)} JSON files. Starting ingestion...")

    total_chunks_inserted = 0

    for idx, json_file in enumerate(json_files):
        print(f"\nProcessing ({idx+1}/{len(json_files)}): {json_file.name}")
        with open(json_file, "r", encoding="utf-8") as f:
            data = json.load(f)

        points = []
        for chunk in data:
            # Deterministically create a UUID out of the chunk_id string 
            # (Qdrant requires integer or UUID for Point IDs)
            point_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, chunk.get("chunk_id", str(uuid.uuid4()))))
            
            # Extract the raw text
            text_to_embed = chunk.get("text", "")
            if not text_to_embed.strip():
                continue
                
            # Compute embeddings
            vector = model.encode(text_to_embed).tolist()

            # Pass the rest of the metadata directly over as the payload
            payload = {
                "chunk_id": chunk.get("chunk_id"),
                "course_id": chunk.get("course_id"),
                "subject": chunk.get("subject"),
                "book_title": chunk.get("book_title"),
                "chapter_number": chunk.get("chapter_number"),
                "chapter_title": chunk.get("chapter_title"),
                "section_title": chunk.get("section_title"),
                "page_start": chunk.get("page_start"),
                "page_end": chunk.get("page_end"),
                "keywords": chunk.get("keywords", []),
                "concepts": chunk.get("concepts", []),
                "difficulty": chunk.get("difficulty"),
                "code_present": chunk.get("code_present", False),
                "text": text_to_embed
            }

            points.append(
                PointStruct(
                    id=point_id,
                    vector=vector,
                    payload=payload
                )
            )

            # Insert in batches to prevent filling RAM
            if len(points) >= BATCH_SIZE:
                client.upsert(
                    collection_name=COLLECTION_NAME,
                    points=points
                )
                total_chunks_inserted += len(points)
                print(f"  Inserted {total_chunks_inserted} cumulative chunks...")
                points = []

        # Insert any remaining points for the current file
        if points:
            client.upsert(
                collection_name=COLLECTION_NAME,
                points=points
            )
            total_chunks_inserted += len(points)
            print(f"  Finished file. Inserted {total_chunks_inserted} cumulative chunks...")

    print(f"\n✅ Ingestion fully complete! Total chunks inserted: {total_chunks_inserted}")

if __name__ == "__main__":
    main()
