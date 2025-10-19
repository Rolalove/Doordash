from django.apps import AppConfig


class AccountsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.accounts'
    verbose_name = "Accounts"

    def ready(self):
        # import signals so they are registered when Django starts
        # keep the import local to avoid side-effects at import time
        try:
            import apps.accounts.signals  # noqa
        except Exception:
            # If signals file missing or has an error, let it fail loudly in dev,
            # but avoid breaking import in some edge cases in production.
            raise
