import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center gradient-page texture-dots px-4">
      <div className="glass-strong w-full max-w-md rounded-3xl p-8 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gold/20 text-brand-orange ring-1 ring-brand-gold/40">
          <Compass size={26} aria-hidden="true" />
        </span>
        <p className="mt-4 font-display text-5xl font-extrabold text-brand-blue-dark">404</p>
        <h1 className="mt-2 font-display text-lg font-bold text-slate-700">
          This page could not be found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          The link may be outdated, or the page has moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-blue to-brand-sky px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
