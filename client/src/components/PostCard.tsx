import { Calendar, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Post } from '../types/blog';
import { CategoryBadge } from './CategoryBadge';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-slate-700 hover:bg-slate-900">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <CategoryBadge category={post.category} />
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formattedDate}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTime} min read
            </span>
          </div>
        </div>

        <Link to={`/post/${post.slug}`} className="group block">
          <h2 className="text-xl font-semibold text-white transition group-hover:text-sky-400">
            {post.title}
          </h2>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">
            {post.excerpt}
          </p>
        </Link>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {post.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300"
            >
              #{tag}
            </span>
          ))}
        </div>
        <Link
          to={`/post/${post.slug}`}
          className="text-xs font-medium text-sky-400 hover:text-sky-300"
        >
          Read more &rarr;
        </Link>
      </div>
    </article>
  );
}
