from django.contrib.admin.apps import AdminConfig


class AAEMSAdminConfig(AdminConfig):
    """Django's admin, with the school's admin site (config.admin_site) as the default site."""

    default_site = "config.admin_site.AAEMSAdminSite"
