interface DomainBadgeProps {
  domain: string | null | undefined;
}

const DOMAIN_COLORS: Record<string, string> = {
  Health: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Education: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Fintech: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  SaaS: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  "E-commerce": "bg-pink-500/15 text-pink-300 border-pink-500/30",
  Social: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  Logistics: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  Entertainment: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  Other: "bg-slate-500/15 text-slate-300 border-slate-500/30",
};

export const DomainBadge = ({ domain }: DomainBadgeProps) => {
  const d = domain || "Other";
  const cls = DOMAIN_COLORS[d] || DOMAIN_COLORS.Other;
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${cls}`}>
      {d}
    </span>
  );
};
