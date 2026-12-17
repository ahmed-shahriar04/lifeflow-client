import Link from "next/link";
import Logo from "@/components/brand/Logo";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import ThemeToggle from "@/components/ui/ThemeToggle";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import RevealSection from "@/components/ui/RevealSection";
import ControlsPreview from "@/components/demo/ControlsPreview";

const card = "min-w-0 rounded-box border border-base-300 bg-base-200 p-5 sm:p-6";
const statuses = ["pending", "inprogress", "done", "canceled", "active", "blocked"];

export default function Home() {
  return (
    <>
      <header className="border-b border-base-300 bg-base-200">
        <Container className="flex min-h-18 items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/login" className="link text-sm font-semibold">Sign in</Link>
            <ThemeToggle />
          </div>
        </Container>
      </header>
      <main>
        <Container className="py-10 sm:py-16">
          <div className="mb-8 border-l-4 border-primary pl-4 sm:mb-10 sm:pl-6">
            <p className="font-heading text-sm font-bold text-secondary">Design system preview</p>
            <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
              Every Drop, A New Hope.
            </h1>
            <p className="mt-3 max-w-xl text-secondary">
              LifeFlow connects people who need blood with willing donors.
              These examples show how the interface looks and behaves.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <section className={card} aria-labelledby="controls">
              <SectionHeading id="controls">Buttons</SectionHeading>
              <ControlsPreview />
            </section>
            <RevealSection className={card} aria-labelledby="statuses">
              <SectionHeading id="statuses">Status badges</SectionHeading>
              <div className="mt-5 flex flex-wrap gap-2">
                {statuses.map((status) => <StatusBadge key={status} status={status} />)}
              </div>
            </RevealSection>
            <section className={card} aria-labelledby="feedback">
              <SectionHeading id="feedback">Loading and empty states</SectionHeading>
              <div className="mt-5 space-y-4">
                <Button loading>Load requests</Button>
                <EmptyState title="No sample requests" description="Requests will appear here when available." />
              </div>
            </section>
          </div>
        </Container>
      </main>
    </>
  );
}
