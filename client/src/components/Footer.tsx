import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 py-8 text-sm text-slate-400">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
        <p>
          &copy; {new Date().getFullYear()} Akshat&apos;s Tech Blog. Built with
          MERN + TypeScript.
        </p>
        <div className="flex items-center gap-5">
          <Link to="/" className="hover:text-slate-200">
            Articles
          </Link>
          <Link to="/about" className="hover:text-slate-200">
            Tech Stack
          </Link>
          <Link to="/admin" className="hover:text-slate-200">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
