from django.apps import AppConfig


class CmsConfig(AppConfig):
    name = "cms"
    verbose_name = "Website content"

    def ready(self):
        from . import signals  # noqa: F401
