import { Database, ExternalLink, KeyRound } from 'lucide-react';

/**
 * Shown on /login and every /dashboard route while VITE_SUPABASE_URL /
 * VITE_SUPABASE_ANON_KEY are absent. Keeps the public landing page alive and
 * tells the operator exactly what to do instead of failing silently.
 */
export default function SetupGate() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="glass-panel rounded-3xl p-6 sm:p-9">
          <span className="inline-flex items-center gap-2 rounded-full bg-gold-tint px-3 py-1.5 text-[12px] font-extrabold uppercase tracking-wide text-gold-strong ring-1 ring-gold/40">
            <Database size={14} strokeWidth={2.6} aria-hidden="true" />
            Backend not connected
          </span>

          <h1 className="mt-4 text-2xl font-extrabold text-ink sm:text-3xl">
            Connect Supabase to open the portal
          </h1>

          <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
            The public site is live. The administrator dashboard needs a Supabase project — two
            environment values are enough to switch it on.
          </p>

          <ol className="mt-6 flex flex-col gap-4">
            <Step
              n={1}
              title="Run the schema"
              body="Supabase → SQL Editor → New query → paste supabase/schema.sql → Run."
            />
            <Step
              n={2}
              title="Create the administrator"
              body="Authentication → Users → Add user (email + password), then run the line below in the SQL Editor."
              code={"select public.promote_to_admin('you@example.com');"}
            />
            <Step
              n={3}
              title="Add the two keys"
              body="Copy .env.example to .env for local dev. On GitHub: Settings → Secrets and variables → Actions → New repository secret, twice."
              code={'VITE_SUPABASE_URL\nVITE_SUPABASE_ANON_KEY'}
            />
            <Step
              n={4}
              title="Allow this address"
              body="Supabase → Authentication → URL Configuration → add this site URL and the same value under Redirect URLs."
              code={window.location.origin + window.location.pathname}
            />
          </ol>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="https://supabase.com/docs/guides/auth"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-dark"
            >
              <ExternalLink size={16} strokeWidth={2.4} aria-hidden="true" />
              Supabase auth docs
            </a>
            <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-bold text-ink-2">
              <KeyRound size={16} strokeWidth={2.4} aria-hidden="true" />
              Full steps are in the Phase 1 report
            </span>
          </div>
        </div>

        <p className="mt-5 text-center text-sm font-semibold text-ink-2">
          The landing page keeps working while the backend is offline.
        </p>
      </div>
    </div>
  );
}

function Step({ n, title, body, code }) {
  return (
    <li className="flex gap-3.5">
      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy text-[13px] font-extrabold text-white">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-extrabold text-ink">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-2">{body}</p>
        {code && (
          <pre className="mt-2 overflow-x-auto rounded-lg bg-surface-2 px-3 py-2.5 text-[13px] font-semibold text-ink ring-1 ring-line">
            {code}
          </pre>
        )}
      </div>
    </li>
  );
}
