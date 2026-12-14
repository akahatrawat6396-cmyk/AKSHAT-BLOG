import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Link, useParams } from 'react-router-dom';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import { fetchPostBySlug } from '../api/client';
import { CategoryBadge } from '../components/CategoryBadge';
import { Post } from '../types/blog';

export function PostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchPostBySlug(slug)
      .then((res) => {
        if (!cancelled) setPost(res.post);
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
  }, [slug]);

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-slate-400">
        Loading article...
      </p>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center">
        <h1 className="text-xl font-semibold text-white">Article not found</h1>
        <p className="mt-2 text-sm text-slate-400">
          {error || 'The requested post does not exist or is unpublished.'}
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to articles
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-sky-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to articles
      </Link>

      <header className="mt-6 border-b border-slate-800 pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryBadge category={post.category} />
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            {formattedDate}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {post.readingTime} min read
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-base text-slate-300">{post.excerpt}</p>

        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded bg-slate-800/80 px-2.5 py-0.5 text-xs text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className="prose prose-invert prose-sky mt-8 max-w-none prose-headings:scroll-mt-20 prose-a:text-sky-400">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
        >
          {post.content}
        </ReactMarkdown>
      </div>
    </article>
  );
}
