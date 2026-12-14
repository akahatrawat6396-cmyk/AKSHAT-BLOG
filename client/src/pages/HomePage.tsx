import { Search } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchPosts } from '../api/client';
import { PostCard } from '../components/PostCard';
import { CATEGORIES, Category, Post } from '../types/blog';

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || '';

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const activeQuery = searchParams.get('q') || '';
  const activeCategory = CATEGORIES.includes(initialCategory as Category)
    ? (initialCategory as Category)
    : '';

  useEffect(() => {
    setSearchInput(activeQuery);
  }, [activeQuery]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchPosts({
      q: activeQuery || undefined,
      category: activeCategory || undefined,
      page,
      limit: 6,
    })
      .then((res) => {
        if (!cancelled) {
          setPosts(res.posts);
          setTotalPages(res.totalPages);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeQuery, activeCategory, page]);

  function updateFilters(nextCategory: string, nextQuery: string) {
    const params = new URLSearchParams();
    if (nextCategory) params.set('category', nextCategory);
    if (nextQuery) params.set('q', nextQuery);
    setPage(1);
    setSearchParams(params);
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    updateFilters(activeCategory, searchInput.trim());
  }

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/40 p-8 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          Engineering Blog
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Practical notes on MERN, TypeScript, JavaScript &amp; DevOps
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-300">
          Deep dives, clean patterns, and production lessons from building
          full-stack TypeScript web applications.
        </p>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-6 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles by title, tag, or topic..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950/80 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            Search
          </button>
        </form>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateFilters('', activeQuery)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                !activeCategory
                  ? 'bg-sky-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
              }`}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => updateFilters(cat, activeQuery)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  activeCategory === cat
                    ? 'bg-sky-500 text-slate-950'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {activeQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                updateFilters(activeCategory, '');
              }}
              className="text-xs text-slate-400 underline hover:text-white"
            >
              Clear search &ldquo;{activeQuery}&rdquo;
            </button>
          )}
        </div>

        {loading && (
          <p className="py-12 text-center text-sm text-slate-400">
            Loading articles...
          </p>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
            {error}
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-sm text-slate-400">
            No articles found matching your criteria.
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <>
            <div className="grid gap-6 md:grid-cols-2">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-200 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-slate-400">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-200 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
