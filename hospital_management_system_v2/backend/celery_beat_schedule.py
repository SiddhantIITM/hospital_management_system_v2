"""
Celery Beat schedule configuration for periodic tasks
"""
from celery.schedules import crontab

# Schedule for daily reminders (runs every day at 8:00 AM)
daily_reminders_schedule = crontab(hour=8, minute=0)

# Schedule for monthly reports (runs on the 1st day of every month at 9:00 AM)
monthly_reports_schedule = crontab(day_of_month=1, hour=9, minute=0)

CELERYBEAT_SCHEDULE = {
    'daily-reminders': {
        'task': 'tasks.daily_reminders',
        'schedule': daily_reminders_schedule,
    },
    'monthly-reports': {
        'task': 'tasks.monthly_reports',
        'schedule': monthly_reports_schedule,
    },
}




