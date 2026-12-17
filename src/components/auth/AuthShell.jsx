import Link from "next/link";
import Logo from "@/components/brand/Logo";
import Container from "@/components/ui/Container";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function AuthShell({ title, description, children, footer }) {
  return (
    <>
      <header className="border-b border-base-300 bg-base-200">
        <Container className="flex min-h-18 items-center justify-between gap-4">
          <Link href="/" aria-label="LifeFlow home"><Logo /></Link>
          <ThemeToggle />
        </Container>
      </header>
      <main>
        <Container className="grid items-start gap-8 pt-8 pb-20 sm:pt-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <aside className="border-l-4 border-primary pl-4 sm:pl-6 lg:mt-8">
            <p className="font-heading text-lg font-extrabold tracking-tight sm:text-2xl lg:text-4xl">
              Every Drop, A New Hope.
            </p>
            <p className="mt-2 max-w-sm text-sm text-secondary sm:text-base">
              LifeFlow connects people who need blood with willing donors.
            </p>
          </aside>
          <section aria-labelledby="auth-title" className="min-w-0 max-w-2xl rounded-box border border-base-300 bg-base-200 p-4 sm:p-8">
            <h1 id="auth-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mb-6 mt-2 text-sm text-secondary">{description}</p>
            {children}
            {footer && <div className="mt-6 border-t border-base-300 pt-4 text-sm">{footer}</div>}
          </section>
        </Container>
      </main>
    </>
  );
}
