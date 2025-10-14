from celery.schedules import crontab

app.conf.beat_schedule = {
    'send-countdown-reminders': {
        'task': 'apps.reservations.tasks.send_countdown_reminders',
        'schedule': crontab(minute='*/5'),
    },
}