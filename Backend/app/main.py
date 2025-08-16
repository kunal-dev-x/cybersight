from fastapi import FastAPI
from app.tasks import scan_asset
from pymongo import MongoClient
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.scanner import manual_subfinder
from app.scanner import manual_amass
from app.scanner import manual_nmap_basic

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/reports", StaticFiles(directory="reports"), name="reports")

client = MongoClient("mongodb://localhost:27017/")
db = client["cybersight_db"]
collection = db["scan_results"]

@app.get("/")
async def root():
    return {"message": "Running FastApi + celery + redis"}


@app.post("/scan/{asset_id}")
async def trigger_scan(asset_id: str):
    scan_asset.delay(asset_id)
    return {"message": f"Scan triggered for {asset_id}"}



@app.post("/manual-subfinder/{asset_id}")
async def trigger_api_subfinder(asset_id: str):
    result = await manual_subfinder(asset_id)   # ✅ await here too
    return {"message": f"Manual Subfinder scan completed for {asset_id}", "result": result}


@app.post("/manual-amass/{asset_id}")
async def trigger_api_amass(asset_id: str):
    result = await manual_amass(asset_id)
    return {"message": f"Manual Subfinder scan completed for {asset_id}", "result": result}

@app.post("/manual-nmap/{asset_id}")
async def trigger_api_nmap(asset_id: str):
    result = await manual_nmap_basic(asset_id)
    return {"message": f"Manual Nmap scan completed for {asset_id}", "result": result}


@app.get("/result")
def get_result():
    results = []
    for doc in collection.find():
        doc["_id"] = str(doc["_id"])  # Convert ObjectId to string for JSON
        results.append(doc)
    return {"results": results}

# uvicorn main:app --reload --host 0.0.0.0 --port 8000
# 