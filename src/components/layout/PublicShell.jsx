import Link from "next/link";

export default function PublicShell({ title, children, href, label }) {
  return (
    <section className="public-container py-18 sm:py-24">
      <div className="max-w-2xl rounded-box border border-base-300 bg-base-200 p-6 sm:p-10">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 leading-relaxed text-secondary">{children}</p>
        <Link href={href} className="btn btn-primary mt-6">{label}</Link>
      </div>
    </section>
  );
}
