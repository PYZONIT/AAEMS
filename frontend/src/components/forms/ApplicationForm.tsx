"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { resumeRules, vacancySections, type Vacancy } from "@/data/careers";
import { useContact, useForms } from "@/components/SiteProvider";
import { hasApi, isEmail, mailto, submit } from "@/lib/api";
import { site } from "@/lib/site";
import Icon, { GrowthMark } from "../Icon";
import { Inline } from "../Text";
import Field, { Honeypot, Message, contactTokens, controlProps, fillText } from "./Field";
import Select from "./Select";

type Status = "idle" | "sending" | "sent" | "emailed";

/** The last choice of role, as the office receives it. Its wording is edited in the CMS. */
const GENERAL = "Other / general application";

/** A copy of the error map without one field. */
function without(record: Record<string, string>, name: string) {
  const next = { ...record };
  delete next[name];
  return next;
}

/** The same rule the backend applies to phone numbers. */
const phonePattern = /^[0-9+()\-. ]{6,30}$/;

/** Content types a browser may declare for each allowed extension (as on the backend). */
const resumeTypes: Record<string, string[]> = {
  ".pdf": ["application/pdf", "application/x-pdf"],
  ".doc": ["application/msword"],
  ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
};

/** Why a chosen file cannot be accepted as a CV — or "" when it can. */
function resumeProblem(file: File | null) {
  if (!file || !file.name) return "Please attach your CV.";
  const dot = file.name.lastIndexOf(".");
  const extension = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  const declared = file.type.split(";")[0].trim().toLowerCase();
  const typeOk = extension in resumeTypes && (declared === "" || declared === "application/octet-stream" || resumeTypes[extension].includes(declared));
  if (!typeOk) return "Please attach your CV as a PDF, DOC or DOCX file.";
  if (file.size === 0) return "This file is empty — please choose another.";
  if (file.size > resumeRules.maxBytes) return "This file is larger than 5 MB — please attach a smaller one.";
  return "";
}

function isWebUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}

/**
 * Job application. Sent to the school's CMS with the CV attached when the backend is
 * configured. A file cannot travel through a mailto link, so the fallback opens the
 * applicant's email app with everything else filled in and asks them to attach the CV there —
 * which is the school's stated process (email the office with the role in the subject line).
 */
export default function ApplicationForm({ vacancies, sections = vacancySections }: { vacancies: Vacancy[]; sections?: typeof vacancySections }) {
  const contact = useContact();
  const forms = useForms();
  const t = forms.application;
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [fileName, setFileName] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const clear = (name: string) => {
    if (errors[name]) setErrors((current) => without(current, name));
  };
  const focusField = (name: string) => formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();

  /** Check the file as soon as it is chosen, rather than only on submit. */
  const onFile = (file: File | null) => {
    const problem = file ? resumeProblem(file) : "";
    setFileName(file && !problem ? file.name : "");
    setErrors((current) => (problem ? { ...current, resume: problem } : without(current, "resume")));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const picked = data.get("resume");
    const file = picked instanceof File && picked.name ? picked : null;

    const found: Record<string, string> = {};
    if (value("name").length < 2) found.name = "Please enter your name.";
    if (!isEmail(value("email"))) found.email = "Please enter a valid email address.";
    if (value("phone") && !phonePattern.test(value("phone"))) found.phone = "Please check this number — digits, spaces and + - ( ) only.";
    if (!value("role")) found.role = "Please select the role you are applying for.";
    if (!value("cover_note")) found.cover_note = "Please tell us why you want to work with us.";
    if (value("lesson_url") && !isWebUrl(value("lesson_url"))) found.lesson_url = "Please enter a full link, starting with https://";
    const fileProblem = resumeProblem(file);
    if (fileProblem) found.resume = fileProblem;
    setErrors(found);
    setNotice("");
    const first = Object.keys(found)[0];
    if (first) {
      focusField(first);
      return;
    }

    const emailLink = mailto(
      contact.careersEmail,
      `Application — ${value("role")}`,
      [
        ["Name", value("name")],
        ["Email", value("email")],
        ["Phone", value("phone")],
        ["Role", value("role")],
        ["Demonstration lesson / portfolio", value("lesson_url")],
        ["CV", "attached to this email"],
      ],
      value("cover_note"),
    );

    const finish = (next: Status) => {
      setStatus(next);
      window.requestAnimationFrame(() => {
        doneRef.current?.focus({ preventScroll: true });
        // The form has just become much shorter: bring the confirmation back into view
        const top = formRef.current?.getBoundingClientRect().top ?? 0;
        if (formRef.current && (top < 0 || top > window.innerHeight * 0.6)) {
          if (site.ready) site.scrollTo(formRef.current);
          else formRef.current.scrollIntoView({ block: "center" });
        }
        if (site.motion && doneRef.current) {
          gsap.from(doneRef.current.children, { autoAlpha: 0, y: 20, duration: 0.7, stagger: 0.08 });
        }
      });
    };

    if (!hasApi) {
      window.location.href = emailLink;
      finish("emailed");
      return;
    }

    setStatus("sending");
    const body = new FormData();
    for (const name of ["name", "email", "phone", "role", "cover_note", "lesson_url", "website"]) body.append(name, value(name));
    if (file) body.append("resume", file, file.name);
    const result = await submit("job-applications", body);

    if (result.ok) {
      finish("sent");
    } else if (result.kind === "invalid") {
      const { non_field_errors, detail, ...rest } = result.errors;
      setErrors(rest);
      setNotice(non_field_errors ?? detail ?? "Please check the highlighted fields and try again.");
      setStatus("idle");
      const firstInvalid = Object.keys(rest)[0];
      if (firstInvalid) focusField(firstInvalid);
    } else if (result.kind === "throttled") {
      setNotice(`We have received several applications from this connection. Please try again later, or call ${contact.phones[0].label}.`);
      setStatus("idle");
    } else {
      // The office must still get the application: hand it to the applicant's email app instead
      window.location.href = emailLink;
      finish("emailed");
    }
  };

  const done = status === "sent" || status === "emailed";
  const sizeHint = t.resume_hint;
  const tokens = {
    ...contactTokens(contact, contact.careersEmail, `mailto:${contact.careersEmail}?subject=Application`),
    file: fileName ? ` (${fileName})` : "",
  };

  return (
    <form className="enquiry careers-form" ref={formRef} onSubmit={onSubmit} noValidate aria-busy={status === "sending"} aria-labelledby={id("title")}>
      <div className="enquiry__body" hidden={done}>
        <h3 className="enquiry__title" id={id("title")}>
          {t.title}
        </h3>
        <p className="enquiry__intro">
          {hasApi ? t.intro : fillText(t.intro_email, { email: contact.careersEmail })}
        </p>

        <div className="enquiry__grid">
          <Field id={id("name")} label={t.name_label} required error={errors.name}>
            <input {...controlProps(id("name"), errors.name)} name="name" type="text" autoComplete="name" maxLength={120} required onInput={() => clear("name")} />
          </Field>
          <Field id={id("email")} label={t.email_label} required error={errors.email}>
            <input {...controlProps(id("email"), errors.email)} name="email" type="email" autoComplete="email" maxLength={254} required onInput={() => clear("email")} />
          </Field>
          <Field id={id("phone")} label={t.phone_label} error={errors.phone}>
            <input {...controlProps(id("phone"), errors.phone)} name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} onInput={() => clear("phone")} />
          </Field>
          <Field id={id("role")} label={t.role_label} required error={errors.role}>
            <Select
              id={id("role")}
              name="role"
              placeholder={t.role_prompt}
              required
              options={[
                ...sections
                  .map((section) => ({
                    label: section.heading,
                    options: vacancies.filter((v) => v.section === section.id).map((role) => ({ value: `${role.title} (${vacancySections.find((fixed) => fixed.id === section.id)?.short ?? section.short})`, label: role.title })),
                  }))
                  .filter((g) => g.options.length),
                { value: GENERAL, label: t.role_general },
              ]}
              invalid={!!errors.role}
              describedBy={`${id("role")}-err`}
              onChange={() => clear("role")}
            />
          </Field>

          <Field
            id={id("cover_note")}
            label={t.cover_label}
            required
            className="enquiry__full"
            hint={t.cover_hint}
            error={errors.cover_note}
          >
            <textarea
              {...controlProps(id("cover_note"), errors.cover_note)}
              name="cover_note"
              rows={6}
              maxLength={3000}
              required
              onInput={() => clear("cover_note")}
            ></textarea>
          </Field>

          <Field
            id={id("lesson_url")}
            label={t.lesson_label}
            className="enquiry__full"
            hint={t.lesson_hint}
            error={errors.lesson_url}
          >
            <input
              {...controlProps(id("lesson_url"), errors.lesson_url)}
              name="lesson_url"
              type="url"
              inputMode="url"
              autoComplete="url"
              maxLength={500}
              placeholder="https://"
              onInput={() => clear("lesson_url")}
            />
          </Field>

          <Field
            id={id("resume")}
            label={t.resume_label}
            required
            className="enquiry__full careers-form__file"
            hint={fileName ? `${fileName} — ${sizeHint}` : sizeHint}
            error={errors.resume}
          >
            <input
              {...controlProps(id("resume"), errors.resume)}
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              required
              onChange={(event) => onFile(event.currentTarget.files?.[0] ?? null)}
            />
          </Field>
        </div>

        <Honeypot />

        <p className="enquiry__alert" role="alert">
          {notice}
        </p>

        <button className="btn btn--block" type="submit" disabled={status === "sending"}>
          <span>{status === "sending" ? forms.shared.sending : hasApi ? t.submit : t.submit_email}</span>
          <Icon name="arrow" />
        </button>
        <p className="enquiry__privacy">
          <Inline text={forms.shared.privacy} />
        </p>
        <p className="enquiry__note">{t.note}</p>
      </div>

      <div className="enquiry__done" hidden={!done} tabIndex={-1} ref={doneRef}>
        <GrowthMark className="enquiry__done-mark" />
        {status === "sent" ? (
          <>
            <h3>{t.sent_title}</h3>
            <Message text={t.sent_text} tokens={tokens} />
          </>
        ) : (
          <>
            <h3>{t.emailed_title}</h3>
            <Message text={t.emailed_text} tokens={tokens} />
          </>
        )}
        <button
          className="link-arrow"
          type="button"
          onClick={() => {
            if (status === "sent") {
              formRef.current?.reset();
              setFileName("");
            }
            setStatus("idle");
          }}
        >
          {status === "sent" ? t.again : t.edit} <Icon name="arrow" />
        </button>
      </div>
    </form>
  );
}
