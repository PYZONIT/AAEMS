"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { contact, grades } from "@/data/site";
import { hasApi, isEmail, isPhone, mailto, submit, todayISO } from "@/lib/api";
import { site } from "@/lib/site";
import Icon, { GrowthMark } from "../Icon";
import Field, { Honeypot, controlProps } from "./Field";
import Select from "./Select";

type Mode = "enquiry" | "visit";
type Status = "idle" | "sending" | "sent" | "emailed";

const copy: Record<Mode, { title: string; intro: string }> = {
  enquiry: {
    title: "Send us an enquiry",
    intro: "Tell us a little about your child and what you would like to know. The school office will reply as soon as it can.",
  },
  visit: {
    title: "Book a campus visit",
    intro:
      "The best way to understand AAEMS is to see it. Tell us when you would like to come — the office will confirm a time and someone to show you around.",
  },
};

const times = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "none", label: "No preference" },
];

/**
 * Admissions enquiry and campus-visit request. Saved to the school's CMS when the
 * backend is configured; otherwise it opens the visitor's email app (see lib/api.ts).
 */
export default function EnquiryForm({ defaultMode = "enquiry" }: { defaultMode?: Mode }) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [minDate, setMinDate] = useState<string>();
  const formRef = useRef<HTMLFormElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // "Book a visit" links elsewhere on the page, and the #visit hash, open the form in visit mode
  useEffect(() => {
    const toVisit = () => {
      setMode("visit");
      setStatus("idle");
    };
    const frame = window.requestAnimationFrame(() => {
      setMinDate(todayISO());
      if (window.location.hash === "#visit") toVisit();
    });
    window.addEventListener("aaems:visit", toVisit);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("aaems:visit", toVisit);
    };
  }, []);

  const changeMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setNotice("");
    if (site.motion && bodyRef.current) {
      window.requestAnimationFrame(() => {
        const fields = bodyRef.current!.querySelectorAll(".enquiry__title, .enquiry__intro, .enquiry__grid > .field:not([hidden])");
        gsap.fromTo(fields, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.04, overwrite: true });
      });
    }
  };

  const clear = (name: string) => {
    if (errors[name]) setErrors((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== name)));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const isVisit = mode === "visit";

    const found: Record<string, string> = {};
    if (value("name").length < 2) found.name = "Please enter your name.";
    if (!isEmail(value("email"))) found.email = "Please enter a valid email address.";
    if (value("phone") && !isPhone(value("phone"))) found.phone = "Please check this number.";
    if (isVisit && value("date") && value("date") < todayISO()) found.date = "Please choose a date from today onwards.";
    setErrors(found);
    setNotice("");
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const emailLink = mailto(
      contact.email,
      isVisit ? "Campus visit request" : `Enquiry — ${value("topic")}`,
      [
        ["Name", value("name")],
        ["Email", value("email")],
        ["Phone", value("phone")],
        ["Grade sought", value("grade")],
        ...(isVisit
          ? ([
              ["Preferred date", value("date")],
              ["Preferred time", times.find((t) => t.value === value("time"))?.label ?? ""],
            ] as [string, string][])
          : ([
              ["Enquiry about", value("topic")],
              ["Day scholar / boarder", value("residency")],
            ] as [string, string][])),
      ],
      value("message"),
    );

    const finish = (next: Status) => {
      setStatus(next);
      window.requestAnimationFrame(() => {
        doneRef.current?.focus({ preventScroll: true });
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
    const common = {
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      grade: value("grade"),
      message: value("message"),
      website: value("website"),
    };
    const result = isVisit
      ? await submit("visit-requests", { ...common, preferred_date: value("date"), preferred_time: value("time") })
      : await submit("enquiries", { ...common, topic: value("topic"), residency: value("residency") });

    if (result.ok) {
      finish("sent");
    } else if (result.kind === "invalid") {
      const { preferred_date, preferred_time, non_field_errors, detail, ...rest } = result.errors;
      setErrors({ ...rest, ...(preferred_date ? { date: preferred_date } : {}), ...(preferred_time ? { time: preferred_time } : {}) });
      setNotice(non_field_errors ?? detail ?? "Please check the highlighted fields and try again.");
      setStatus("idle");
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
  const isVisit = mode === "visit";

  return (
    <form className="enquiry" ref={formRef} onSubmit={onSubmit} noValidate aria-busy={status === "sending"}>
      <fieldset className="enquiry__mode">
        <legend className="visually-hidden">What would you like to do?</legend>
        <label>
          <input type="radio" name="mode" value="enquiry" checked={!isVisit} onChange={() => changeMode("enquiry")} />
          <span>Make an enquiry</span>
        </label>
        <label>
          <input type="radio" name="mode" value="visit" checked={isVisit} onChange={() => changeMode("visit")} />
          <span>Book a campus visit</span>
        </label>
      </fieldset>

      <div className="enquiry__body" ref={bodyRef} hidden={done}>
        <h3 className="enquiry__title">{copy[mode].title}</h3>
        <p className="enquiry__intro">{copy[mode].intro}</p>

        <div className="enquiry__grid">
          <Field id={id("name")} label="Parent / guardian name" required error={errors.name}>
            <input {...controlProps(id("name"), errors.name)} name="name" type="text" autoComplete="name" maxLength={120} required onInput={() => clear("name")} />
          </Field>
          <Field id={id("phone")} label="Mobile number" error={errors.phone}>
            <input {...controlProps(id("phone"), errors.phone)} name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} onInput={() => clear("phone")} />
          </Field>
          <Field id={id("email")} label="Email address" required error={errors.email}>
            <input {...controlProps(id("email"), errors.email)} name="email" type="email" autoComplete="email" maxLength={254} required onInput={() => clear("email")} />
          </Field>
          <Field id={id("grade")} label="Grade sought" error={errors.grade}>
            <Select
              id={id("grade")}
              name="grade"
              placeholder="Select a grade…"
              options={[
                { label: "Primary Years", options: grades.primary.map((g) => ({ value: g, label: g })) },
                { label: "Secondary Years", options: grades.secondary.map((g) => ({ value: g, label: g })) },
              ]}
              invalid={!!errors.grade}
              describedBy={`${id("grade")}-err`}
            />
          </Field>

          <Field id={id("topic")} label="Enquiry about" hidden={isVisit} error={errors.topic}>
            <Select
              id={id("topic")}
              name="topic"
              defaultValue="Admissions"
              options={["Admissions", "Academics & Curriculum", "Fees", "Boarding & Residential", "General Enquiry"].map((t) => ({ value: t, label: t }))}
              invalid={!!errors.topic}
              describedBy={`${id("topic")}-err`}
            />
          </Field>
          <Field id={id("residency")} label="Day scholar or boarder" hidden={isVisit} error={errors.residency}>
            <Select
              id={id("residency")}
              name="residency"
              placeholder="Not sure yet"
              options={[{ value: "Day scholar", label: "Day scholar" }, { value: "Boarder (Std 6–10)", label: "Boarder (Std 6–10)" }]}
              invalid={!!errors.residency}
              describedBy={`${id("residency")}-err`}
            />
          </Field>

          <Field id={id("date")} label="Preferred date" hidden={!isVisit} error={errors.date}>
            <input {...controlProps(id("date"), errors.date)} name="date" type="date" min={minDate} onInput={() => clear("date")} />
          </Field>
          <Field id={id("time")} label="Preferred time" hidden={!isVisit} error={errors.time}>
            <Select
              id={id("time")}
              name="time"
              defaultValue="morning"
              options={times}
              invalid={!!errors.time}
              describedBy={`${id("time")}-err`}
            />
          </Field>

          <Field id={id("message")} label="Message" className="enquiry__full" error={errors.message}>
            <textarea {...controlProps(id("message"), errors.message)} name="message" rows={3} maxLength={3000} placeholder="Tell us how we can help you…"></textarea>
          </Field>
        </div>

        <Honeypot />

        <p className="enquiry__alert" role="alert">
          {notice}
        </p>

        <button className="btn btn--block" type="submit" disabled={status === "sending"}>
          <span>{status === "sending" ? "Sending…" : hasApi ? (isVisit ? "Request a visit" : "Send enquiry") : "Write the email"}</span>
          <Icon name="arrow" />
        </button>
        <p className="enquiry__privacy">
          How we use your details: <a href="/privacy">Privacy</a>.
        </p>
        <p className="enquiry__note">
          {hasApi
            ? "Your message goes straight to the school office. Fields marked * are required."
            : `Pressing the button opens your own email app with the message ready to send to ${contact.email}. Fields marked * are required.`}
        </p>
      </div>

      <div className="enquiry__done" hidden={!done} tabIndex={-1} ref={doneRef}>
        <GrowthMark className="enquiry__done-mark" />
        {status === "sent" ? (
          <>
            <h3>Thank you</h3>
            <p>
              {isVisit ? "Your visit request has reached the school office." : "Your enquiry has reached the school office."} We will reply as soon as we can. For anything urgent, call{" "}
              <a className="text-link" href={contact.phones[0].href}>
                {contact.phones[0].label}
              </a>
              .
            </p>
          </>
        ) : (
          <>
            <h3>Almost done</h3>
            <p>
              Your email app should now be open with your message ready — please press <strong>Send</strong> there to deliver it. If nothing opened, write to us at{" "}
              <a className="text-link" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>{" "}
              or call{" "}
              <a className="text-link" href={contact.phones[0].href}>
                {contact.phones[0].label}
              </a>
              .
            </p>
          </>
        )}
        {isVisit ? <p>Visits are by arrangement — the office will confirm a time and someone to show you around.</p> : null}
        <button
          className="link-arrow"
          type="button"
          onClick={() => {
            if (status === "sent") formRef.current?.reset();
            setStatus("idle");
          }}
        >
          {status === "sent" ? "Send another message" : "Edit the message"} <Icon name="arrow" />
        </button>
      </div>
    </form>
  );
}
