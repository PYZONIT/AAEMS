"use client";

import { createContext, useContext, type ReactNode } from "react";
import defaults from "@/content/defaults.json";
import type { FormsContent, SiteContent } from "@/content/types";
import { toContact, type Contact } from "@/lib/contact";

/**
 * Hands the site-wide contact details and the wording of the forms (both edited in the CMS) to client
 * components: the forms and the phone bar. The root layout reads them on the server and wraps the page in this provider.
 */
const ContactContext = createContext<Contact>(toContact((defaults.site as SiteContent).contact));
const FormsContext = createContext<FormsContent>(defaults.forms as FormsContent);

export function SiteProvider({ contact, forms, children }: { contact: Contact; forms: FormsContent; children: ReactNode }) {
  return (
    <ContactContext.Provider value={contact}>
      <FormsContext.Provider value={forms}>{children}</FormsContext.Provider>
    </ContactContext.Provider>
  );
}

export function useContact() {
  return useContext(ContactContext);
}

/** The wording of the enquiry, contact and job application forms (admin → Website pages → Forms). */
export function useForms() {
  return useContext(FormsContext);
}
