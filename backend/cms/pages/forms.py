"""The wording of the website's forms: enquiry and campus visit, contact, job application.

What a form sends to the school office (the choice values, the email it writes) stays fixed in code, so the
office's records keep their categories whatever the wording here. Error messages stay in code too.
"""

from .fields import Elsewhere, Page, Paragraphs, Section, Text

TOKENS_HELP = "Type {phone} and {email} where the school’s first phone number and email address should appear; they are taken from Site-wide details and become links. Put **stars** around words to show them in bold."
EMAIL_HELP = "Type {email} where the school’s email address should appear (from Site-wide details)."
NO_SYSTEM = "Shown only if the website cannot reach the school office system, when the form opens the family’s own email app instead."
CHOICE_HELP = "The wording of one choice in the list. The choices and their order are fixed; the office still receives “{value}” whatever the wording here."


def label(name, default, help=""):
    """A field label, button or other short line: plain words, no markup."""
    return Text(name, default, max_length=60, markup=False, required=True, help=help)


def choice(name, value):
    return Text(name, value, max_length=60, markup=False, required=True, help=CHOICE_HELP.format(value=value))


def intro(name, default, help=""):
    return Text(name, default, max_length=300, multiline=True, markup=False, help=help)


def message(name, default, help=TOKENS_HELP):
    return Paragraphs(name, default, max_length=500, help=help)


PAGE = Page(
    "forms",
    "Forms",
    "/contact",
    help="Headings, introductions, labels, buttons and the messages families see after sending a form.",
    group="Every page",
    sections=[
        Section(
            "shared",
            "Wording on every form",
            help="Lines that read the same on the enquiry, contact and job application forms.",
            privacy=Text("Privacy line", "How we use your details: [Privacy](/privacy).", max_length=120,
                         help="Under the send button. [words](/privacy) makes a link to the Privacy page."),
            sending=label("Button while sending", "Sending…", help="The send button’s words for the moment the form is being sent."),
        ),
        Section(
            "enquiry",
            "Enquiry & visit form",
            help="The form on the Home and Admissions pages. On the Book a Visit page it opens ready to book a visit; families switch between the two at the top of the form.",
            mode_question=label("Switch: question", "What would you like to do?",
                                help="Not shown on screen: read aloud by screen readers before the two choices."),
            mode_enquiry=label("Switch: enquiry", "Make an enquiry"),
            mode_visit=label("Switch: visit", "Book a campus visit"),
            enquiry_title=label("Enquiry: heading", "Send us an enquiry"),
            enquiry_intro=intro("Enquiry: introduction",
                                "Tell us a little about your child and what you would like to know. The school office will reply as soon as it can."),
            visit_title=label("Visit: heading", "Book a campus visit"),
            visit_intro=intro("Visit: introduction",
                              "The best way to understand AAEMS is to see it. Tell us when you would like to come — the office will confirm a time and someone to show you around."),
            name_label=label("Name: label", "Parent / guardian name"),
            phone_label=label("Mobile: label", "Mobile number"),
            email_label=label("Email: label", "Email address"),
            grade_label=label("Grade: label", "Grade sought"),
            grade_prompt=label("Grade: prompt", "Select a grade…", help="Shown before a grade is chosen. The grades themselves are fixed."),
            grade_primary=label("Grade: first group", "Primary Years", help="Small heading above Grades 1–5 in the list."),
            grade_secondary=label("Grade: second group", "Secondary Years", help="Small heading above Grades 6–10 in the list."),
            topic_label=label("Enquiry about: label", "Enquiry about", help="Shown for enquiries only."),
            topic_admissions=choice("Enquiry about: choice 1", "Admissions"),
            topic_academics=choice("Enquiry about: choice 2", "Academics & Curriculum"),
            topic_fees=choice("Enquiry about: choice 3", "Fees"),
            topic_boarding=choice("Enquiry about: choice 4", "Boarding & Residential"),
            topic_general=choice("Enquiry about: choice 5", "General Enquiry"),
            residency_label=label("Day scholar or boarder: label", "Day scholar or boarder", help="Shown for enquiries only."),
            residency_prompt=label("Day scholar or boarder: prompt", "Not sure yet", help="Shown before a choice is made."),
            residency_day=choice("Day scholar or boarder: choice 1", "Day scholar"),
            residency_boarder=choice("Day scholar or boarder: choice 2", "Boarder (Std 6–10)"),
            date_label=label("Preferred date: label", "Preferred date", help="Shown for visits only."),
            time_label=label("Preferred time: label", "Preferred time", help="Shown for visits only."),
            time_morning=choice("Preferred time: choice 1", "Morning"),
            time_afternoon=choice("Preferred time: choice 2", "Afternoon"),
            time_none=choice("Preferred time: choice 3", "No preference"),
            message_label=label("Message: label", "Message"),
            message_placeholder=label("Message: example text", "Tell us how we can help you…", help="Pale text in the empty box."),
            submit_enquiry=label("Send button: enquiry", "Send enquiry"),
            submit_visit=label("Send button: visit", "Request a visit"),
            submit_email=label("Send button: by email", "Write the email", help=NO_SYSTEM),
            note=intro("Note under the button", "Your message goes straight to the school office. Fields marked * are required."),
            note_email=intro("Note under the button: by email",
                             "Pressing the button opens your own email app with the message ready to send to {email}. Fields marked * are required.",
                             help=f"{NO_SYSTEM} {EMAIL_HELP}"),
            sent_title=label("After sending: heading", "Thank you"),
            sent_enquiry=message("After sending an enquiry",
                                 "Your enquiry has reached the school office. We will reply as soon as we can. For anything urgent, call {phone}."),
            sent_visit=message("After sending a visit request",
                               "Your visit request has reached the school office. We will reply as soon as we can. For anything urgent, call {phone}."),
            visit_after=Text("After a visit request: last line", "Visits are by arrangement — the office will confirm a time and someone to show you around.",
                             max_length=300, multiline=True, help="Added under the message after a visit request."),
            again=label("After sending: button", "Send another message"),
            emailed_title=label("By email: heading", "Almost done", help=NO_SYSTEM),
            emailed_text=message("By email: message",
                                 "Your email app should now be open with your message ready — please press **Send** there to deliver it. If nothing opened, write to us at {email} or call {phone}.",
                                 help=f"{NO_SYSTEM} {TOKENS_HELP}"),
            edit=label("By email: button", "Edit the message", help="Takes the family back to the form."),
        ),
        Section(
            "contact",
            "Contact form",
            help="The “Send us a message” form on the Contact page.",
            title=label("Heading", "Send Us a Message"),
            intro=intro("Introduction",
                        "Fill in the form and press the button — your message goes straight to the school office. Fields marked * are required."),
            intro_email=intro("Introduction: by email",
                              "Fill in the form and press the button — your own email app will open with the message ready to send to {email}. Fields marked * are required.",
                              help=f"{NO_SYSTEM} {EMAIL_HELP}"),
            first_name_label=label("First name: label", "First Name"),
            first_name_placeholder=label("First name: example text", "Your first name", help="Pale text in the empty box."),
            last_name_label=label("Last name: label", "Last Name"),
            last_name_placeholder=label("Last name: example text", "Your last name", help="Pale text in the empty box."),
            email_label=label("Email: label", "Email Address"),
            email_placeholder=label("Email: example text", "your@email.com", help="Pale text in the empty box."),
            phone_label=label("Phone: label", "Phone Number"),
            phone_placeholder=label("Phone: example text", "Your mobile number", help="Pale text in the empty box."),
            topic_label=label("Enquiry type: label", "Enquiry Type"),
            topic_prompt=label("Enquiry type: prompt", "Select a topic…", help="Shown before a topic is chosen."),
            topic_admissions=choice("Enquiry type: choice 1", "Admissions & Enrolment"),
            topic_visit=choice("Enquiry type: choice 2", "Campus Visit / Tour"),
            topic_academics=choice("Enquiry type: choice 3", "Academics & Curriculum"),
            topic_fees=choice("Enquiry type: choice 4", "Fees"),
            topic_boarding=choice("Enquiry type: choice 5", "Boarding & Residential"),
            topic_general=choice("Enquiry type: choice 6", "General Enquiry"),
            child_label=label("Child’s age or grade: label", "Child's Age / Grade (if applicable)"),
            child_placeholder=label("Child’s age or grade: example text", "e.g. 8 years old / Grade 3", help="Pale text in the empty box."),
            message_label=label("Message: label", "Message"),
            message_placeholder=label("Message: example text", "Tell us how we can help you…", help="Pale text in the empty box."),
            submit=label("Send button", "Send Message"),
            submit_email=label("Send button: by email", "Write the Email", help=NO_SYSTEM),
            note=intro("Note under the button", "Your message goes straight to the school office."),
            note_email=intro("Note under the button: by email", "Your message is sent from your own email account, directly to the school office.", help=NO_SYSTEM),
            sent_title=label("After sending: heading", "Thank You"),
            sent_text=message("After sending: message",
                              "Your message has reached the school office. We will reply as soon as we can. For anything urgent, call {phone}."),
            again=label("After sending: button", "Send another message"),
            emailed_title=label("By email: heading", "Almost Done", help=NO_SYSTEM),
            emailed_text=message("By email: message",
                                 "Your email app should now be open with your message ready — please press **Send** there to deliver it. If nothing opened, write to us at {email} or call {phone}.",
                                 help=f"{NO_SYSTEM} {TOKENS_HELP}"),
            edit=label("By email: button", "Edit the message", help="Takes the visitor back to the form."),
        ),
        Section(
            "application",
            "Job application form",
            elsewhere=[
                Elsewhere("The roles visitors choose from", collection="vacancy"),
            ],
            help="The application form on the Careers page.",
            title=label("Heading", "Send an Application"),
            intro=intro("Introduction",
                        "Your application goes straight to the school office, with your CV attached. Fields marked * are required."),
            intro_email=intro("Introduction: by email",
                              "Pressing the button opens your own email app with your application ready to send to {email}. A file cannot be added from this page, so you will attach your CV to that email yourself. Fields marked * are required.",
                              help=f"{NO_SYSTEM} Type {{email}} where the careers email address should appear (from Site-wide details)."),
            name_label=label("Name: label", "Full name"),
            email_label=label("Email: label", "Email address"),
            phone_label=label("Phone: label", "Phone number"),
            role_label=label("Role: label", "Role"),
            role_prompt=label("Role: prompt", "Select a role…", help="Shown before a role is chosen."),
            role_general=choice("Role: last choice", "Other / general application"),
            cover_label=label("Note: label", "Why you want to work with us"),
            cover_hint=Text("Note: hint", "A clear note: this school, in this place, at this moment.", max_length=200, markup=False,
                            help="Small grey line under the box."),
            lesson_label=Text("Lesson link: label", "Link to a demonstration lesson or portfolio", max_length=80, markup=False, required=True),
            lesson_hint=Text("Lesson link: hint", "A recorded demonstration lesson in your area of expertise — or your portfolio, for Arts and PSPE roles.",
                             max_length=200, markup=False, help="Small grey line under the box."),
            resume_label=label("CV: label", "Your CV"),
            resume_hint=label("CV: hint", "PDF, DOC or DOCX, up to 5 MB.",
                              help="Small grey line under the file box. The file types and size limit themselves are fixed: change this only to reword it."),
            submit=label("Send button", "Send application"),
            submit_email=label("Send button: by email", "Write the email", help=NO_SYSTEM),
            note=intro("Note under the button", "Applications without the note and the lesson or portfolio link will not be considered."),
            sent_title=label("After sending: heading", "Thank you"),
            sent_text=message("After sending: message",
                              "Your application and CV have reached the school office. We watch the lesson or portfolio first, then talk online. For anything urgent, call {phone}."),
            again=label("After sending: button", "Send another application"),
            emailed_title=label("By email: heading", "One more step", help=NO_SYSTEM),
            emailed_text=message(
                "By email: message",
                "Your email app should now be open with your application ready. **Please attach your CV{file} to that email**, then press **Send** — a file cannot be added from this page.\n\n"
                "If nothing opened, write to {email} with the role in the subject line, and attach your CV, your note and your lesson or portfolio link.",
                help=f"{NO_SYSTEM} Leave an empty line between paragraphs. {{email}} becomes the careers email address as a link; "
                     "{file} shows the name of the CV the applicant chose, in brackets; {phone} the school’s first phone number. "
                     "Put **stars** around words to show them in bold.",
            ),
            edit=label("By email: button", "Edit the application", help="Takes the applicant back to the form."),
        ),
    ],
)
