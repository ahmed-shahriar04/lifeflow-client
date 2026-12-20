"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCircleCheck, faClock, faCircleXmark } from "@fortawesome/free-solid-svg-icons";
import UserAvatar from "@/components/auth/UserAvatar";
import Button from "@/components/ui/Button";
import DashboardLoading from "../DashboardLoading";
import useDonationData from "@/hooks/useDonationData";
import ApplicationSummary, { ApplicationStatus } from "./ApplicationSummary";
import { availabilityOptions, formatDate, volunteerRequest } from "./applications";

const instructions = {
  pending: ["Your application is waiting for admin review. You can continue using your Donor Dashboard.", faClock],
  approved: ["Welcome to the LifeFlow volunteer team! Your Volunteer Dashboard is ready.", faCircleCheck],
  rejected: ["Your volunteer application was not approved. You can continue using LifeFlow as a donor.", faCircleXmark],
};

function ApplicationForm({ onSubmitted }) {
  const form = useRef(null);
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(form.current.querySelectorAll("[data-volunteer-field]"), {
        opacity: 0, y: 8, duration: 0.3, stagger: 0.055, clearProps: "opacity,transform",
      });
    });
    return () => motion.revert();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    const values = new FormData(event.currentTarget);
    const motivation = values.get("motivation")?.trim();
    if (motivation.length < 20) {
      setError("Please explain your motivation in at least 20 characters.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const { application } = await volunteerRequest("", {
        method: "POST", body: { motivation, experience: values.get("experience"),
          availability: values.get("availability"), acceptedResponsibilities: values.has("responsibilities") },
      });
      onSubmitted(application);
    } catch (failure) {
      setError(failure.cause === 400 ? "Check your motivation, availability, and responsibilities agreement." : failure.message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return <form ref={form} onSubmit={submit} className="volunteer-panel space-y-5">
    <h2 className="text-xl font-bold">Your application</h2>
    <fieldset disabled={busy} className="min-w-0 space-y-4">
      <div data-volunteer-field>
        <label htmlFor="volunteer-motivation" className="auth-label">Why do you want to become a volunteer?</label>
        <textarea className="textarea auth-control" id="volunteer-motivation" name="motivation"
          aria-describedby="volunteer-motivation-hint" rows={4} minLength={20} maxLength={1500} required />
        <p id="volunteer-motivation-hint" className="text-sm text-secondary">20–1,500 characters</p>
      </div>
      <div data-volunteer-field>
        <label htmlFor="volunteer-experience" className="auth-label">Relevant experience (optional)</label>
        <textarea className="textarea auth-control" id="volunteer-experience" name="experience" rows={3} maxLength={1000} />
      </div>
      <fieldset data-volunteer-field>
        <legend className="auth-label">Availability</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(availabilityOptions).map(([value, label]) => <label className="volunteer-choice" key={value}>
            <input className="sr-only" type="radio" name="availability" value={value} required />{label}
          </label>)}
        </div>
      </fieldset>
      <label data-volunteer-field className="volunteer-agreement flex items-start gap-3">
        <input name="responsibilities" type="checkbox" className="checkbox checkbox-success shrink-0" required />
        <span>I understand that volunteer responsibilities include reviewing blood donation requests, updating authorized donation statuses, and respecting user privacy.</span>
      </label>
    </fieldset>
    {error && <p role="alert" className="auth-error">{error}</p>}
    <Button type="submit" loading={busy} className="volunteer-action">Submit Application <FontAwesomeIcon icon={faArrowRight} /></Button>
  </form>;
}

export default function VolunteerApplication() {
  const router = useRouter();
  const { data, error, loading, refresh } = useDonationData("/mine", volunteerRequest, { keepPrevious: true });
  const [submitted, setSubmitted] = useState(null);
  const entries = data?.applications ?? [];
  const latest = submitted && entries[0]?.id !== submitted.id ? submitted : entries[0] ?? submitted;
  const pending = latest?.status === "pending";
  const canApply = data?.canApply && !pending;

  useEffect(() => {
    if (!pending) return;
    const update = () => { if (!document.hidden) refresh(); };
    const timer = setInterval(update, 25_000);
    window.addEventListener("focus", update);
    return () => { clearInterval(timer); window.removeEventListener("focus", update); };
  }, [pending, refresh]);

  function continueToDashboard() {
    router.replace("/dashboard");
    router.refresh();
  }

  return <div className="space-y-5">
    {loading && !latest && <DashboardLoading label="Loading volunteer application" />}
    {error && <div className="space-y-2"><p className="auth-error" role="alert">{error}</p>
      <Button variant="outline" onClick={refresh}>Retry</Button></div>}
    {data && <section className="volunteer-panel" aria-label="Your application profile">
      <div className="flex items-center gap-3"><UserAvatar image={data.profile.image} name={data.profile.name} size={54} />
        <div className="min-w-0 wrap-anywhere"><h2 className="text-lg font-bold">{data.profile.name}</h2><p>{data.profile.email}</p></div>
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-7 gap-y-2">
        {[["Blood group", data.profile.bloodGroup], ["District", data.profile.district], ["Upazila", data.profile.upazila]]
          .map(([label, value]) => <div key={label}><dt className="text-sm text-secondary">{label}</dt><dd>{value ?? "—"}</dd></div>)}
      </dl>
    </section>}
    {latest && <section className="volunteer-panel space-y-4" key={latest.id + latest.status}>
      <div role="status" className="flex flex-wrap items-center gap-3">
        <FontAwesomeIcon icon={instructions[latest.status][1]} className={"volunteer-status-icon volunteer-icon-" + latest.status} aria-hidden="true" />
        <ApplicationStatus status={latest.status} />
        <p>{instructions[latest.status][0]}</p>
      </div>
      <ApplicationSummary application={latest} />
      {pending && <Button variant="outline" onClick={refresh} disabled={loading}>Check for updates</Button>}
      {latest.status === "approved" && <Button className="volunteer-action" onClick={continueToDashboard}>Continue to Volunteer Dashboard</Button>}
      {latest.status === "rejected" && data?.nextEligibleAt && !canApply && data.profile.role === "donor" &&
        <p className="text-sm text-secondary">You can reapply after {formatDate(data.nextEligibleAt)} (24 hours after review).</p>}
    </section>}
    {data && !latest && data.profile.role === "volunteer" &&
      <p className="volunteer-panel">Your account already has volunteer access.</p>}
    {canApply && <ApplicationForm onSubmitted={(application) => {
      setSubmitted(application);
      refresh();
    }} />}
    {entries.length > 1 && <section className="volunteer-panel space-y-3">
      <h2 className="text-lg font-bold">Previous applications</h2>
      {entries.slice(1).map((application) => <details key={application.id} className="border-b border-base-300 pb-2">
        <summary className="cursor-pointer py-2">{formatDate(application.createdAt)} · <ApplicationStatus status={application.status} /></summary>
        <ApplicationSummary application={application} />
      </details>)}
    </section>}
    <Link className="btn btn-outline volunteer-action" href="/dashboard">Back to Dashboard</Link>
  </div>;
}
