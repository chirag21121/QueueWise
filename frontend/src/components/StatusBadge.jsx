const config = {
  waiting:   { dot: 'bg-amber-400',  pill: 'bg-amber-50  text-amber-700  ring-amber-200'  },
  called:    { dot: 'bg-blue-500',   pill: 'bg-blue-50   text-blue-700   ring-blue-200'   },
  serving:   { dot: 'bg-violet-500', pill: 'bg-violet-50 text-violet-700 ring-violet-200' },
  completed: { dot: 'bg-emerald-500',pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200'},
  cancelled: { dot: 'bg-red-400',    pill: 'bg-red-50    text-red-700    ring-red-200'    },
  skipped:   { dot: 'bg-slate-400',  pill: 'bg-slate-50  text-slate-600  ring-slate-200'  },
  active:    { dot: 'bg-emerald-500',pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200'},
  paused:    { dot: 'bg-amber-400',  pill: 'bg-amber-50  text-amber-700  ring-amber-200'  },
  completed_queue: { dot: 'bg-slate-400', pill: 'bg-slate-50 text-slate-600 ring-slate-200' },
};

export default function StatusBadge({ status }) {
  const c = config[status] ?? { dot: 'bg-slate-400', pill: 'bg-slate-50 text-slate-600 ring-slate-200' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ${c.pill}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      <span className="capitalize">{status}</span>
    </span>
  );
}
