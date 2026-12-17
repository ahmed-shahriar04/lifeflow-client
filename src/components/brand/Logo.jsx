import Image from "next/image";

export default function Logo({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-heading text-xl font-extrabold tracking-tight">
      <Image src="/icon.svg" alt={compact ? "LifeFlow" : ""} width={40} height={40} />
      {!compact && <span>LifeFlow</span>}
    </span>
  );
}
