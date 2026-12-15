'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal, Timer, UserRound, X } from 'lucide-react';
import { calls } from '../../lib/demo-data';
import { Badge, Panel, SectionTitle, cn } from '../../components/ui';

const filters = ['All calls', 'Inbound', 'Qualified', 'Booked', 'Transferred', 'Escalated', 'Failed'];

function matchesFilter(call: (typeof calls)[number], filter: string) {
  if (filter === 'All calls') return true;
  if (filter === 'Inbound') return call.state === 'Live' || call.agent.includes('Intake');
  if (filter === 'Qualified') return call.outcome === 'Qualified';
  if (filter === 'Booked') return call.outcome.includes('Booking');
  if (filter === 'Transferred') return call.state === 'Transferred';
  if (filter === 'Escalated') return call.state === 'Escalated';
  return call.state === 'Review';
}

export default function CallsInbox() {
  const [active, setActive] = useState('All calls');
  const [q, setQ] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [highConfidenceOnly, setHighConfidenceOnly] = useState(false);
  const [tag, setTag] = useState('All tags');

  const visibleCalls = useMemo(() => {
    const query = q.trim().toLowerCase();
    return calls.filter((call) => {
      const searchable = [call.caller, call.phone, call.agent, call.outcome, call.tag].join(' ').toLowerCase();
      return (
        matchesFilter(call, active) &&
        (!query || searchable.includes(query)) &&
        (!highConfidenceOnly || call.quality >= 90) &&
        (tag === 'All tags' || call.tag === tag)
      );
    });
  }, [active, highConfidenceOnly, q, tag]);

  const selected = visibleCalls[0] || null;

  return (
    <>
      <SectionTitle
        eyebrow="Calls inbox"
        title="Every conversation, searchable."
        description="Filter outcomes, inspect transcript availability, compare quality signals, and route exception calls without losing operational context."
        action={<Badge tone="violet">236 synthetic records</Badge>}
      />
      <Panel className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/[.08] bg-[#0b0e1f] px-3">
            <Search size={16} className="text-slate-500" />
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search caller, number, agent, transcript…" aria-label="Search calls" className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-slate-600" />
          </div>
          <div className="flex gap-2 overflow-auto">
            {filters.map((filter) => (
              <button type="button" onClick={() => setActive(filter)} key={filter} aria-pressed={active === filter} className={cn('whitespace-nowrap rounded-lg px-3 py-2 text-xs transition', active === filter ? 'bg-violet-300/15 text-violet-100' : 'bg-white/[.03] text-slate-400 hover:text-white')}>
                {filter}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setShowFilters((value) => !value)} aria-expanded={showFilters} className="inline-flex items-center gap-2 rounded-xl border border-white/[.08] px-3 py-2 text-xs text-slate-300">
            {showFilters ? <X size={15} /> : <SlidersHorizontal size={15} />} More filters
          </button>
        </div>
        {showFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl border border-violet-300/15 bg-violet-300/[.04] p-3 text-xs text-slate-300" role="region" aria-label="Additional call filters">
            <label className="flex items-center gap-2"><input type="checkbox" checked={highConfidenceOnly} onChange={(event) => setHighConfidenceOnly(event.target.checked)} /> Quality 90+ only</label>
            <label className="flex items-center gap-2">Tag <select value={tag} onChange={(event) => setTag(event.target.value)} className="rounded-lg border border-white/[.1] bg-[#0b0e1f] px-2 py-1 text-xs text-slate-200"><option>All tags</option>{[...new Set(calls.map((call) => call.tag))].map((value) => <option key={value}>{value}</option>)}</select></label>
            <span className="text-slate-500" aria-live="polite">{visibleCalls.length} matching call{visibleCalls.length === 1 ? '' : 's'}</span>
          </div>
        )}
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_.55fr]">
        <Panel className="overflow-hidden">
          <div className="grid grid-cols-[1.4fr_.8fr_.7fr_.7fr_.5fr] gap-3 border-b border-white/[.07] px-5 py-3 text-[10px] font-semibold uppercase tracking-[.13em] text-slate-500"><span>Caller &amp; intent</span><span>Outcome</span><span>Quality</span><span>Duration</span><span>Time</span></div>
          <div>
            {visibleCalls.length === 0 ? <div className="px-5 py-12 text-center text-sm text-slate-500">No calls match the selected filters.</div> : visibleCalls.map((call) => (
              <Link href="/dashboard/review" key={call.id} className={cn('grid grid-cols-[1.4fr_.8fr_.7fr_.7fr_.5fr] items-center gap-3 border-b border-white/[.06] px-5 py-4 text-sm transition hover:bg-white/[.025]', selected?.id === call.id ? 'bg-violet-300/[.035]' : '')}>
                <div className="min-w-0"><div className="flex items-center gap-2"><span className={call.state === 'Live' ? 'status-dot' : 'h-2 w-2 rounded-full bg-slate-600'} /><p className="truncate font-medium">{call.caller}</p></div><p className="mt-1 truncate pl-4 text-xs text-slate-500">{call.phone} • {call.agent}</p></div>
                <div><Badge tone={call.state === 'Escalated' ? 'danger' : call.outcome.includes('Booking') ? 'lime' : call.state === 'Live' ? 'cyan' : 'muted'}>{call.outcome}</Badge></div>
                <div><p className="text-sm text-slate-200">{call.quality}</p><p className="mt-1 text-[10px] text-slate-500">lead {call.score}</p></div>
                <div className="flex items-center gap-1 text-slate-400"><Timer size={13} />{call.duration}</div><div className="text-xs text-slate-500">{call.time}</div>
              </Link>
            ))}
          </div>
        </Panel>
        <Panel className="p-5">
          {selected ? <>
            <div className="flex items-start justify-between"><div><p className="text-sm font-medium">Selected call</p><p className="mt-1 text-xs text-slate-500">First match in the current local demo dataset</p></div><Badge tone="cyan">{selected.state}</Badge></div>
            <div className="mt-5 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-100"><UserRound size={18} /></div><div><p className="font-medium">{selected.caller}</p><p className="mt-1 text-xs text-slate-500">{selected.phone}</p></div></div>
            <div className="mt-5 space-y-4 border-t border-white/[.07] pt-5 text-sm"><p className="flex justify-between"><span className="text-slate-500">Agent</span><span>{selected.agent}</span></p><p className="flex justify-between"><span className="text-slate-500">Outcome</span><span>{selected.outcome}</span></p><p className="flex justify-between"><span className="text-slate-500">Transcript</span><span className="text-lime-200">Available</span></p><p className="flex justify-between"><span className="text-slate-500">Quality score</span><span>{selected.quality}/100</span></p></div>
            <Link href="/dashboard/review" className="mt-6 block rounded-xl bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#111326]">Open review workspace</Link>
          </> : <div role="status" aria-live="polite" className="flex min-h-56 flex-col items-center justify-center text-center"><div className="grid h-10 w-10 place-items-center rounded-xl bg-white/[.04] text-slate-500"><Search size={18} /></div><p className="mt-4 text-sm font-medium text-slate-300">No call selected</p><p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">Adjust the active filters or search term to inspect a matching call.</p></div>}
        </Panel>
      </div>
    </>
  );
}
