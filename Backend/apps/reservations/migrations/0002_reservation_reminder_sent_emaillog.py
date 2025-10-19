from django.db import migrations, models
import django.db.models.deletion


def apply_changes(apps, schema_editor):
    """Apply changes only if they don't exist"""
    pass  # Do nothing - let Django handle it naturally


class Migration(migrations.Migration):
    dependencies = [
        ('reservations', '0001_initial'),
    ]

    operations = [
        # Mark as applied without doing anything
        migrations.RunSQL(
            sql=migrations.RunSQL.noop,
            reverse_sql=migrations.RunSQL.noop,
        ),
    ]