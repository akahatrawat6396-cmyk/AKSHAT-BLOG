import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchPosts } from '../api/client';
import { PostCard } from '../components/PostCard';
import { CATEGORIES, Category, Post } from '../types/blog';

const CATEGORY_DESCRIPTIONS: Record<Category, string> = {
  MERN: 'Full-stack architecture with MongoDB, Express, React, and Node.js.',
  TypeScript: 'Type safety, schema inference, and scalable application patterns.',
  JavaScript: 'Core language mechanics, async patterns, and modern browser APIs.',
  DevOps: 'Docker containers, CI/CD workflows, and cloud deployments.',
};

export function CategoryPage() {
  const { category } = useParams<{ category: string }>();
  const isValid = CATEGORIES.includes(category as Category);
  const validCategory = isValid ? (category as Category) : null;

  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPage(1);
  }, [category]);

  useEffect(() => {
    if (!validCategory) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    fetchPosts({ category: validCategory, page, limit: 6 })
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
  }, [validCategory, page]);

  if (!validCategory) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center">
        <h1 className="text-xl font-semibold text-white">Category not found</h1>
        <p className="mt-2 text-sm text-slate-400">
          Choose one of: {CATEGORIES.join(', ')}.
        </p>
        <Link
          to="/"
          className="mt-4 inline-block text-sm font-medium text-sky-400 hover:underline"
        >
          &larr; Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          Category
        </p>
        <h1 className="mt-1 text-3xl font-bold text-white">{validCategory}</h1>
        <p className="mt-2 text-sm text-slate-300">
          {CATEGORY_DESCRIPTIONS[validCategory]}
        </p>
      </div>

      {loading && (
        <p className="py-10 text-center text-sm text-slate-400">
          Loading {validCategory} posts...
        </p>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-sm text-slate-400">
          No published posts in {validCategory} yet.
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
    </div>
  );
}
