import os
from pathlib import Path
from dotenv import load_dotenv
from pymongo import MongoClient

# Explicitly load .env from PROJECT ROOT
BASE_DIR = Path(__file__).resolve().parents[2] 
ENV_PATH = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_PATH)

mongo_uri = os.getenv("MONGO_URI")
db_name = os.getenv("DB_NAME")

print("MONGO_URI =", mongo_uri)
print("DB_NAME =", db_name)

if not mongo_uri:
    raise RuntimeError("MONGO_URI not found in .env")

if not db_name:
    raise RuntimeError("DB_NAME not found in .env")

client = MongoClient(mongo_uri)
mongo_db = client[db_name]
notifications_collection = mongo_db["notifications"]

