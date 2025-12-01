"""
Celery application configuration
"""
from app import create_app, celery

app = create_app()

# Register tasks with celery
from tasks import make_task
daily_reminders, monthly_reports, export_treatment_csv = make_task(celery)

