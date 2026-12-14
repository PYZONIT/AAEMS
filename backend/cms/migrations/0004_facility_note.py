from django.db import migrations, models

HOSTELS_NOTE = "A view across the campus. Photographs of the hostels will be added when the school supplies them."


def add_hostels_note(apps, schema_editor):
    """The hostels still show a stand-in photograph: keep the note the website showed for them."""
    apps.get_model("cms", "Facility").objects.filter(slug="hostels", note="").update(note=HOSTELS_NOTE)


class Migration(migrations.Migration):
    dependencies = [("cms", "0003_website_pages")]

    operations = [
        migrations.AddField(
            model_name="facility",
            name="note",
            field=models.CharField(
                blank=True,
                help_text="A small note under the description, for example to say a photograph is a stand-in. Leave empty to show none.",
                max_length=200,
            ),
        ),
        migrations.RunPython(add_hostels_note, migrations.RunPython.noop),
    ]
