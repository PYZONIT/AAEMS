"""Keep the website in step with the CMS: refresh its cache after edits, tidy up after deleted uploads."""

from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from . import revalidate
from .models import FAQ, Event, Facility, FacilityImage, GalleryImage, MediaAsset, SiteSettings, Vacancy

COLLECTIONS = (SiteSettings, Facility, FacilityImage, GalleryImage, Vacancy, Event, FAQ)


def _collection_changed(sender, **kwargs):
    revalidate.soon("cms")


for model in COLLECTIONS:
    post_save.connect(_collection_changed, sender=model, dispatch_uid=f"revalidate-{model.__name__}-save")
    post_delete.connect(_collection_changed, sender=model, dispatch_uid=f"revalidate-{model.__name__}-delete")


@receiver(post_delete, sender=MediaAsset, dispatch_uid="media-asset-files")
def _delete_asset_files(sender, instance, **kwargs):
    from .media import delete_files

    delete_files(instance)
    # Pages using it fall back to their default photograph (cms.pages.fields.Image.resolve)
    revalidate.soon("pages")
