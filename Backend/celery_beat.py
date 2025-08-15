from celery import Celery

celery_app = Celery(
    "domain_scanning",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/0"
)

celery_app.conf.beat_schedule = {
    "auto_scan_every_3_min": {
        "task": "app.tasks.scan_asset",
        "schedule": 600.0,
        # "args": ("http://localhost:5173/",)
        "args": ("frondeurlabs.com",)
    }
}

celery_app.conf.timezone = 'UTC'

celery_app.autodiscover_tasks(['app'])