import { useState } from 'react';
import { BellRing, Megaphone, Pin, Send, Trash2 } from 'lucide-react';
import { announcements as seed, demoAccounts } from '../../../data/mockData.js';
import { useToast } from '../../common/Toast.jsx';

const AUDIENCES = ['Everyone', 'Parents', 'Students', 'Teachers'];

/** Admin posts notices; list lives in local state until the backend lands. */
export default function AnnouncementsManager() {
  const { push } = useToast();
  const [items, setItems] = useState(seed);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('Everyone');
  const [pinned, setPinned] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      push('Add both a title and a message before posting.', { tone: 'info' });
      return;
    }

    const notice = {
      id: `ann-${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      audience,
      author: demoAccounts.admin.name,
      date: new Date().toISOString().slice(0, 10),
      pinned,
    };

    setItems((list) => (pinned ? [notice, ...list] : [notice, ...list]));
    setTitle('');
    setBody('');
    setPinned(false);
    push('Notice posted to the portal.');
  };

  const remove = (id) => {
    setItems((list) => list.filter((n) => n.id !== id));
    push('Notice removed.', { tone: 'info' });
  };

  return (
    <section
      id="announcements"
      className="scroll-mt-28 rounded-3xl border border-white/70 bg-white p-4 shadow-[0_18px_44px_-26px_rgba(15,76,129,0.6)] sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-orange to-rose-500 text-white ring-1 ring-white/40">
          <Megaphone size={18} strokeWidth={2.3} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-base font-extrabold text-brand-blue-dark sm:text-lg">
            Announcements Manager
          </h2>
          <p className="text-[12.5px] text-slate-500">{items.length} notice(s) published</p>
        </div>
      </div>

      {/* Composer */}
      <form onSubmit={submit} className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
        <label htmlFor="ann-title" className="block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
          Notice title
        </label>
        <input
          id="ann-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Mid-term break starts Friday"
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-sky focus:ring-2 focus:ring-brand-sky/25"
        />

        <label htmlFor="ann-body" className="mt-3 block text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500">
          Message
        </label>
        <textarea
          id="ann-body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="Write the notice parents, students and staff will see…"
          className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-sky focus:ring-2 focus:ring-brand-sky/25"
        />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="ann-audience" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Audience
            </label>
            <select
              id="ann-audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="mt-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-brand-sky"
            >
              {AUDIENCES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-slate-600">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#D9532F]"
            />
            <Pin size={14} aria-hidden="true" /> Pin to top
          </label>

          <button
            type="submit"
            className="mt-5 ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-4 py-2.5 text-[13.5px] font-bold text-white transition hover:brightness-110"
          >
            <Send size={15} strokeWidth={2.4} aria-hidden="true" />
            Post notice
          </button>
        </div>
      </form>

      {/* Published list */}
      <ul className="mt-4 flex flex-col gap-2.5">
        {items.map((n) => (
          <li
            key={n.id}
            className={`rounded-2xl border p-3.5 transition ${
              n.pinned
                ? 'border-brand-gold/50 bg-amber-50/70'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {n.pinned && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold/20 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-700">
                      <Pin size={10} aria-hidden="true" /> Pinned
                    </span>
                  )}
                  <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-brand-blue">
                    {n.audience}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold leading-snug text-slate-800">{n.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{n.body}</p>
                <p className="mt-2 text-[11.5px] text-slate-400">
                  {n.author} · {formatDate(n.date)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => remove(n.id)}
                aria-label={`Delete notice: ${n.title}`}
                className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}

        {items.length === 0 && (
          <li className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <BellRing size={20} className="mx-auto text-slate-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold text-slate-500">No notices published yet</p>
          </li>
        )}
      </ul>
    </section>
  );
}

function formatDate(iso) {
  try {
    return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}
