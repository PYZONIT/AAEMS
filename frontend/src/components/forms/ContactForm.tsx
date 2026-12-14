"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { useContact, useForms } from "@/components/SiteProvider";
import { hasApi, isEmail, mailto, submit } from "@/lib/api";
import { site } from "@/lib/site";
import Icon, { GrowthMark } from "../Icon";
import { Inline } from "../Text";
import Field, { Honeypot, Message, contactTokens, controlProps, fillText } from "./Field";
import Select from "./Select";

type Status = "idle" | "sending" | "sent" | "emailed";

/** The topics offered on the school's own contact form, as the office receives them. Their wording is edited in the CMS. */
const topics = ["Admissions & Enrolment", "Campus Visit / Tour", "Academics & Curriculum", "Fees", "Boarding & Residential", "General Enquiry"];

/** A copy of the error map without one field. */
function without(record: Record<string, string>, name: string) {
  const next = { ...record };
  delete next[name];
  return next;
}

/** The same rule the backend applies to phone numbers. */
const phonePattern = /^[0-9+()\-. ]{6,30}$/;

/**
 * "Send us a message". Saved to the school's CMS when the backend is configured;
 * otherwise it opens the visitor's email app (see lib/api.ts).
 */
export default function ContactForm() {
  const contact = useContact();
  const forms = useForms();
  const t = forms.contact;
  const topicLabels = [t.topic_admissions, t.topic_visit, t.topic_academics, t.topic_fees, t.topic_boarding, t.topic_general];
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const clear = (name: string) => {
    if (errors[name]) setErrors((current) => without(current, name));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();

    const found: Record<string, string> = {};
    if (!value("first_name")) found.first_name = "Please enter your first name.";
    if (!value("last_name")) found.last_name = "Please enter your last name.";
    if (!isEmail(value("email"))) found.email = "Please enter a valid email address.";
    if (value("phone") && !phonePattern.test(value("phone"))) found.phone = "Please check this number — digits, spaces and + - ( ) only.";
    if (!value("enquiry_type")) found.enquiry_type = "Please select a topic.";
    if (!value("message")) found.message = "Please write your message.";
    setErrors(found);
    setNotice("");
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const emailLink = mailto(
      contact.email,
      `Website enquiry — ${value("enquiry_type")}`,
      [
        ["Name", `${value("first_name")} ${value("last_name")}`],
        ["Email", value("email")],
        ["Phone", value("phone")],
        ["Enquiry type", value("enquiry_type")],
        ["Child's age / grade", value("child_age_grade")],
      ],
      value("message"),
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
    const result = await submit("contact-messages", {
      first_name: value("first_name"),
      last_name: value("last_name"),
      email: value("email"),
      phone: value("phone"),
      enquiry_type: value("enquiry_type"),
      child_age_grade: value("child_age_grade"),
      message: value("message"),
      website: value("website"),
    });

    if (result.ok) {
      finish("sent");
    } else if (result.kind === "invalid") {
      const { non_field_errors, detail, ...rest } = result.errors;
      setErrors(rest);
      setNotice(non_field_errors ?? detail ?? "Please check the highlighted fields and try again.");
      setStatus("idle");
      const firstInvalid = Object.keys(rest)[0];
      if (firstInvalid) formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    } else if (result.kind === "throttled") {
      setNotice(`We have received several messages from this connection. Please try again later, or call ${contact.phones[0].label}.`);
      setStatus("idle");
    } else {
      // The office must still get the message: hand it to the visitor's email app instead
      window.location.href = emailLink;
      finish("emailed");
    }
  };

  const done = status === "sent" || status === "emailed";
  const tokens = contactTokens(contact);

  return (
    <form className="enquiry contact-form" ref={formRef} onSubmit={onSubmit} noValidate aria-busy={status === "sending"} aria-labelledby={id("title")}>
      <div className="enquiry__body" hidden={done}>
        <h3 className="enquiry__title" id={id("title")}>
          {t.title}
        </h3>
        <p className="enquiry__intro">
          {hasApi ? t.intro : fillText(t.intro_email, { email: contact.email })}
        </p>

        <div className="enquiry__grid">
          <Field id={id("first_name")} label={t.first_name_label} required error={errors.first_name}>
            <input {...controlProps(id("first_name"), errors.first_name)} name="first_name" type="text" autoComplete="given-name" maxLength={80} placeholder={t.first_name_placeholder} required onInput={() => clear("first_name")} />
          </Field>
          <Field id={id("last_name")} label={t.last_name_label} required error={errors.last_name}>
            <input {...controlProps(id("last_name"), errors.last_name)} name="last_name" type="text" autoComplete="family-name" maxLength={80} placeholder={t.last_name_placeholder} required onInput={() => clear("last_name")} />
          </Field>
          <Field id={id("email")} label={t.email_label} required error={errors.email}>
            <input {...controlProps(id("email"), errors.email)} name="email" type="email" autoComplete="email" maxLength={254} placeholder={t.email_placeholder} required onInput={() => clear("email")} />
          </Field>
          <Field id={id("phone")} label={t.phone_label} error={errors.phone}>
            <input {...controlProps(id("phone"), errors.phone)} name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} placeholder={t.phone_placeholder} onInput={() => clear("phone")} />
          </Field>
          <Field id={id("enquiry_type")} label={t.topic_label} required error={errors.enquiry_type}>
            <Select
              id={id("enquiry_type")}
              name="enquiry_type"
              placeholder={t.topic_prompt}
              required
              options={topics.map((value, i) => ({ value, label: topicLabels[i] }))}
              invalid={!!errors.enquiry_type}
              describedBy={`${id("enquiry_type")}-err`}
              onChange={() => clear("enquiry_type")}
            />
          </Field>
          <Field id={id("child_age_grade")} label={t.child_label} error={errors.child_age_grade}>
            <input {...controlProps(id("child_age_grade"), errors.child_age_grade)} name="child_age_grade" type="text" maxLength={100} placeholder={t.child_placeholder} onInput={() => clear("child_age_grade")} />
          </Field>
          <Field id={id("message")} label={t.message_label} required className="enquiry__full" error={errors.message}>
            <textarea {...controlProps(id("message"), errors.message)} name="message" rows={4} maxLength={3000} placeholder={t.message_placeholder} required onInput={() => clear("message")}></textarea>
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
        <p className="enquiry__note">
          {hasApi ? t.note : t.note_email}
        </p>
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
            if (status === "sent") formRef.current?.reset();
            setStatus("idle");
          }}
        >
          {status === "sent" ? t.again : t.edit} <Icon name="arrow" />
        </button>
      </div>
    </form>
  );
}
