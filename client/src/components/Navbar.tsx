import { Menu, Search, Terminal, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../types/blog';

export function Navbar() {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
    setMenuOpen(false);
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-sky-400' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-white"
        >
          <Terminal className="h-5 w-5 text-sky-400" />
          <span>Akshat.dev</span>
        </Link>

        <nav className="hidden items-center gap-5 md:flex">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          {CATEGORIES.map((cat) => (
            <NavLink key={cat} to={`/category/${cat}`} className={navClass}>
              {cat}
            </NavLink>
          ))}
          <NavLink to="/about" className={navClass}>
            About
          </NavLink>
          <NavLink to="/admin" className={navClass}>
            Admin
          </NavLink>
        </nav>

        <form
          onSubmit={handleSearch}
          className="hidden items-center gap-2 md:flex"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts..."
              aria-label="Search posts"
              className="w-48 rounded-lg border border-slate-800 bg-slate-900 py-1.5 pl-8 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </form>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-800 bg-slate-950 px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search posts..."
                className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1.5 pl-8 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </form>
          <div className="flex flex-col gap-3">
            <NavLink
              to="/"
              end
              onClick={() => setMenuOpen(false)}
              className={navClass}
            >
              Home
            </NavLink>
            {CATEGORIES.map((cat) => (
              <NavLink
                key={cat}
                to={`/category/${cat}`}
                onClick={() => setMenuOpen(false)}
                className={navClass}
              >
                {cat}
              </NavLink>
            ))}
            <NavLink
              to="/about"
              onClick={() => setMenuOpen(false)}
              className={navClass}
            >
              About
            </NavLink>
            <NavLink
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className={navClass}
            >
              Admin
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
