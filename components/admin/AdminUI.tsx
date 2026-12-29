import type { ReactNode } from "react";
export function Table({ heads, rows }: { heads: string[]; rows: React.ReactNode[][] }) {
 return <div className="max-w-full overflow-x-auto"><table className="w-full min-w-[640px] border-collapse text-left text-sm"><thead className="bg-muted/65"><tr>{heads.map(h => <th key={h} scope="col" className="whitespace-nowrap border-b border-border px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-b border-border/70 last:border-0 transition-colors hover:bg-muted/40">{r.map((c,j) => <td key={j} className="max-w-[24rem] px-4 py-3 align-top leading-5">{c}</td>)}</tr>)}</tbody></table>{!rows.length && <p className="p-6 text-center text-sm text-muted-foreground">No data recorded yet.</p>}</div>;
}

export function PageHeading({title,description}: {title:string;description:string}) {
 return <header className="border-b border-border pb-5"><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">Operations</p><h1 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p></header>;
}
export function Panel({children}: {children:ReactNode}) { return <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">{children}</section>; }
