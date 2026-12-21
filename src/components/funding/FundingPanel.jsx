"use client";

import ScrollReveal from "@/components/ui/ScrollReveal";
import { useState } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDroplet, faHandHoldingHeart, faLink, faPlus, faUsers, faWallet } from "@fortawesome/free-solid-svg-icons";
import { authenticatedRequest } from "@/lib/auth-client";
import { formatFunding } from "@/lib/funding";
import useDonationData from "@/hooks/useDonationData";
import UserAvatar from "@/components/auth/UserAvatar";
import Button from "@/components/ui/Button";
import ContributionForm from "./ContributionForm";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const numberFormat = new Intl.NumberFormat("en-US");

const reasons = [
  ["Stronger Community", "Support a platform that brings donors and recipients together.", faUsers],
  ["Blood Awareness", "Support the importance of blood donation awareness.", faDroplet],
  ["Better Accessibility", "Support efforts to make donor connections easier.", faLink],
];

function FundingStatistics({ statistics, loading, live }) {
  const metrics = [
    ["Total Funds Raised", statistics && formatFunding(statistics.amountMinor, statistics.currency), faWallet],
    ["Contributions", statistics && numberFormat.format(statistics.contributions), faHandHoldingHeart],
    ["Contributors", statistics && numberFormat.format(statistics.contributors), faUsers],
  ];

  return (
    <section className="landing-container landing-section" aria-labelledby="funding-stats-title">
      <ScrollReveal>
        <p className="funding-kicker">Our Community Impact</p>
        <h2 id="funding-stats-title">Generosity in numbers.</h2>
        <p className="landing-lede">Every contribution tells a story of kindness.</p>
      </ScrollReveal>
      <dl className="funding-stats">
        {metrics.map(([label, value, icon], index) => (
          <ScrollReveal key={label} revealDelay={index * 50}>
            <span className="funding-icon"><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
            <dt>{label}</dt>
            <dd>{loading ? <span className="funding-skeleton" aria-label="Loading" /> : value ?? "Unavailable"}</dd>
          </ScrollReveal>
        ))}
      </dl>
      <p className="mt-4 text-sm funding-muted">Gross verified USD {live === false ? "test " : ""}contributions, before refunds.</p>
    </section>
  );
}

export function FundingHistory({ data, loading, error, page, changePage, refresh, embedded = false }) {
  const total = data?.pagination.total;
  const lastPage = Math.min(10000, data?.pagination.totalPages ?? 0);

  return (
    <section className={embedded ? "dashboard-card rounded-box bg-base-200 p-5" : "funding-soft-section"} aria-labelledby="funding-history-title">
      <div className={embedded ? "min-w-0" : "landing-container landing-section"}>
        {embedded ? <h2 id="funding-history-title" className="mb-4 text-lg font-bold">Verified contributions</h2> : <ScrollReveal>
          <p className="funding-kicker">Transparency Matters</p>
          <h2 id="funding-history-title">Every contribution counts.</h2>
          <p className="landing-lede">A record of successfully verified community contributions.</p>
        </ScrollReveal>}
        <div className="funding-history">
          {loading ? (
            <div role="status" className="space-y-3 p-5">
              <span className="sr-only">Loading funding history</span>
              {Array.from({ length: 3 }, (_, index) => <span className="funding-skeleton funding-skeleton-row" key={index} aria-hidden="true" />)}
            </div>
          ) : error ? (
            <div className="space-y-3 p-5">
              <p role="alert" className="auth-error">Funding history could not be loaded. Please try again.</p>
              <Button variant="outline" onClick={refresh}>Retry</Button>
            </div>
          ) : data?.contributions.length ? (
            <div role="region" tabIndex={0} aria-label="Scrollable funding history" className="overflow-x-auto">
              <table className="table funding-table min-w-[29rem]">
                <caption className="sr-only">Verified Stripe contributions</caption>
                <thead><tr><th scope="col">Contributor name</th><th scope="col">Contribution amount</th><th scope="col">Contribution date</th></tr></thead>
                <tbody>{data.contributions.map((row, index) => (
                  <tr key={index}>
                    <th scope="row"><div className="flex items-center gap-2"><UserAvatar name={row.contributorName} /><span className="wrap-anywhere">{row.contributorName}</span></div></th>
                    <td className="funding-history-money">{formatFunding(row.amountMinor, row.currency)}</td>
                    <td><time dateTime={row.paidAt}>{dateFormat.format(new Date(row.paidAt))}</time></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : (
            <div className="funding-history-empty">
              <h3>{total ? "No contributions on this page." : "Every contribution starts with kindness."}</h3>
              <p>{total ? "Choose another page of funding history." : "No verified contributions have been recorded yet."}</p>
            </div>
          )}
        </div>
        {data && <div className="funding-history-footer">
          <p className="funding-muted" role="status">{total} verified {(data.historyLive ?? data.checkout?.live) === false ? "test " : ""}{total === 1 ? "contribution" : "contributions"}</p>
          {(page > 1 || lastPage > 1) && (
            <nav aria-label="Funding history pages" className="flex flex-wrap items-center gap-2">
              <Button variant="outline" disabled={page <= 1} onClick={() => changePage(page - 1)}>Previous</Button>
              <span className="text-sm">Page {page} of {Math.max(page, lastPage)}</span>
              <Button variant="outline" disabled={page >= lastPage} onClick={() => changePage(page + 1)}>Next</Button>
            </nav>
          )}
        </div>}
      </div>
    </section>
  );
}

function FundingFaq({ checkout }) {
  const minimum = Number.isSafeInteger(checkout?.minMinor)
    ? `The configured minimum contribution is ${formatFunding(checkout.minMinor, checkout.currency)}.`
    : "The configured minimum is temporarily unavailable. Check the contribution form before continuing.";
  const questions = [
    ["Is my payment secure?", "Payments are processed through Stripe Checkout. LifeFlow does not store your card details."],
    ["What is the minimum contribution?", minimum],
    ["When will my contribution appear?", "It appears after the backend receives and verifies successful payment confirmation. A pending payment is still being verified."],
    ["Can I donate blood instead?", "Yes. You can register as a donor and respond to blood donation requests, subject to applicable requirements."],
    ["Will real money be charged?", checkout?.live === true ? "Yes. A successful live payment charges the amount shown at Stripe Checkout." : checkout?.live === false ? "Stripe test payments do not charge real money." : "Payment mode is unavailable until checkout settings load."],
  ];
  return (
    <section className="landing-container landing-section landing-split" aria-labelledby="funding-faq-title">
      <ScrollReveal as="h2" id="funding-faq-title">Funding FAQ</ScrollReveal>
      <div className="landing-faq">
        {questions.map(([question, answer], index) => (
          <ScrollReveal as="details" key={question} className="group" revealDelay={(index % 3) * 50}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
              {question}<FontAwesomeIcon icon={faPlus} className="public-accent shrink-0 group-open:rotate-45" aria-hidden="true" />
            </summary>
            <p className="pb-4 text-sm leading-relaxed funding-muted">{answer}</p>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}

export default function FundingPanel() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refresh } = useDonationData("/fundings?page=" + page, authenticatedRequest);

  return (
    <>
      <FundingStatistics statistics={data?.statistics} loading={loading} live={data?.checkout?.live} />

      <section id="give-fund" className="funding-soft-section" aria-labelledby="give-fund-title">
        <div className="landing-container landing-section landing-split funding-contribution">
          <div>
            <ScrollReveal as="p" className="funding-kicker">Make a Contribution</ScrollReveal>
            <ScrollReveal as="h2" id="give-fund-title">Small acts.<br />Big kindness.<br />Give with heart.</ScrollReveal>
            <ScrollReveal as="p" className="landing-lede">Choose an amount that feels right for you. Every contribution matters.</ScrollReveal>
            <ScrollReveal as="figure" className="landing-hero-photo funding-contribution-photo">
              <div><Image src="/images/landing-clinic.webp" alt="Sunlight falling across red chairs in a blood donation clinic"
                fill sizes="(min-width: 900px) 30vw, 85vw" className="object-cover" /></div>
            </ScrollReveal>
          </div>
          <ContributionForm checkout={data?.checkout} loading={loading} />
        </div>
      </section>

      <section className="landing-container landing-section" aria-labelledby="funding-reasons-title">
        <ScrollReveal>
          <p className="funding-kicker">The Power of Giving</p>
          <h2 id="funding-reasons-title">Why your support matters.</h2>
        </ScrollReveal>
        <ul className="funding-reasons">
          {reasons.map(([title, description, icon], index) => (
            <ScrollReveal as="li" key={title} revealDelay={index * 50}>
              <span className="funding-icon"><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
              <h3>{title}</h3><p className="funding-muted">{description}</p>
            </ScrollReveal>
          ))}
        </ul>
      </section>

      <FundingHistory data={data} error={error} loading={loading} page={page} changePage={setPage} refresh={refresh} />
      <FundingFaq checkout={data?.checkout} />
    </>
  );
}
