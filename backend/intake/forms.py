from datetime import timedelta

from django import forms
from django.utils import timezone

from .models import FollowUp, Lead

STAFF_KINDS = [(k, FollowUp.Kind(k).label) for k in (*FollowUp.CONTACT_KINDS, FollowUp.Kind.NOTE)]


class FollowUpForm(forms.Form):
    """The "Log a follow-up" panel on a lead."""

    kind = forms.ChoiceField(
        label="What did you do?", choices=STAFF_KINDS, initial=FollowUp.Kind.CALL, widget=forms.RadioSelect
    )
    outcome = forms.ChoiceField(label="Result", choices=[("", "—")] + FollowUp.Outcome.choices, required=False)
    note = forms.CharField(
        label="Notes", required=False, max_length=3000,
        widget=forms.Textarea(attrs={"rows": 3, "placeholder": "What was said, what the family wants, what happens next…"}),
    )
    happened_at = forms.DateTimeField(
        label="When", input_formats=["%Y-%m-%dT%H:%M"],
        widget=forms.DateTimeInput(attrs={"type": "datetime-local"}, format="%Y-%m-%dT%H:%M"),
    )
    next_follow_up = forms.DateField(
        label="Next follow-up", required=False, widget=forms.DateInput(attrs={"type": "date"}, format="%Y-%m-%d"),
    )
    stage = forms.ChoiceField(label="Move to stage", choices=[("", "Keep current stage")] + Lead.Stage.choices, required=False)

    def __init__(self, *args, lead=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.lead = lead
        self.fields["happened_at"].initial = timezone.localtime().replace(second=0, microsecond=0)

    def clean_happened_at(self):
        value = self.cleaned_data["happened_at"]
        if value > timezone.now() + timedelta(minutes=5):
            raise forms.ValidationError("This can't be in the future.")
        return value

    def clean_next_follow_up(self):
        value = self.cleaned_data.get("next_follow_up")
        if value and value < timezone.localdate():
            raise forms.ValidationError("Pick today or a later date.")
        return value

    def clean(self):
        data = super().clean()
        kind, outcome = data.get("kind"), data.get("outcome")
        if kind == FollowUp.Kind.NOTE and not (data.get("note") or "").strip():
            self.add_error("note", "Write the note.")
        if kind == FollowUp.Kind.NOTE and outcome:
            data["outcome"] = ""
        if data.get("stage") == Lead.Stage.LOST and not (data.get("note") or "").strip():
            self.add_error("note", "Say briefly why the family is not joining.")
        if self.lead is not None and data.get("stage") == self.lead.stage:
            data["stage"] = ""
        return data
