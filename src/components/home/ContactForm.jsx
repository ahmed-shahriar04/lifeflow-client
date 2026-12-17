"use client";

import { useRef, useState } from "react";
import Button from "@/components/ui/Button";

const fields = [
  ["name", "Full name", "text", 2, 80, "name"],
  ["email", "Email address", "email", 3, 254, "email"],
  ["subject", "Subject", "text", 3, 120, "off"],
];

export default function ContactForm() {
  const busy = useRef(false);
  const submission = useRef(null);
  const [state, setState] = useState({ busy: false, message: "", error: false });

  async function send(event) {
    event.preventDefault();
    if (busy.current) return;

    const form = event.currentTarget;
    const input = Object.fromEntries(new FormData(form));
    const signature = JSON.stringify(input);
    if (submission.current?.signature !== signature) {
      submission.current = { signature, id: crypto.randomUUID() };
    }
    busy.current = true;
    setState({ busy: true, message: "", error: false });

    try {
      const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, submissionId: submission.current.id }),
        signal: AbortSignal.timeout(7000),
      });
      if (response.status === 429) throw new Error("Too many messages. Please try again later.");
      if (response.status === 400) throw new Error("Check your details and enter a message of at least 10 characters.");
      if (!response.ok) throw new Error("Your message could not be saved. Please try again.");
      form.reset();
      submission.current = null;
      setState({ busy: false, message: "Your message was saved. Thank you for contacting LifeFlow.", error: false });
    } catch (error) {
      setState({ busy: false, message: error.name === "Error" && !(error instanceof TypeError)
        ? error.message : "Your message could not be saved. Please try again.", error: true });
    } finally {
      busy.current = false;
    }
  }

  return (
    <form onSubmit={send} className="min-w-0 rounded-box border border-base-300 bg-base-200 p-5 sm:p-7">
      <fieldset disabled={state.busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
        {fields.map(([name, label, type, min, max, autocomplete]) => (
          <div key={name} className={name === "subject" ? "sm:col-span-2" : ""}>
            <label className="auth-label" htmlFor={"contact-" + name}>{label}</label>
            <input id={"contact-" + name} name={name} type={type} required
              minLength={min} maxLength={max} autoComplete={autocomplete} className="input auth-control" />
          </div>
        ))}
        <div className="sm:col-span-2">
          <label className="auth-label" htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows={4} minLength={10} maxLength={2000}
            className="textarea auth-control" required aria-describedby="contact-guidance" />
          <p id="contact-guidance" className="mt-1 text-xs text-secondary">Please keep medical records and sensitive information out of your message.</p>
        </div>
        <div className="hidden" aria-hidden="true">
          <label htmlFor="contact-website">Leave this field blank</label>
          <input name="website" id="contact-website" tabIndex={-1} autoComplete="off" />
        </div>
      </fieldset>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button type="submit" loading={state.busy}>Send message</Button>
        {state.message && <p role={state.error ? "alert" : "status"} className={state.error ? "auth-error" : "text-sm font-semibold text-base-content"}>
          {state.message}
        </p>}
      </div>
    </form>
  );
}
