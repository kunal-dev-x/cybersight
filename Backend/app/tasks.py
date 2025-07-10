from celery import Celery
from app.scanner import enrich_asset

celery_app = Celery (
    "asm_tasks",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/0"
)

@celery_app.task
def scan_asset(asset_id):
    print(f"Scanning asset: {asset_id}")
    enrich_asset(asset_id)
    print(f"Scan is completed for: {asset_id}")   