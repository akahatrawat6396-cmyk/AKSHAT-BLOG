import { Link } from 'react-router-dom';
import { Category } from '../types/blog';

const BADGE_COLORS: Record<Category, string> = {
  MERN: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  TypeScript: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  JavaScript: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  DevOps: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
};

interface CategoryBadgeProps {
  category: Category;
  linked?: boolean;
}

export function CategoryBadge({ category, linked = true }: CategoryBadgeProps) {
  const classes = `inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition hover:opacity-85 ${
    BADGE_COLORS[category]
  }`;

  if (!linked) {
    return <span className={classes}>{category}</span>;
  }

  return (
    <Link to={`/category/${category}`} className={classes}>
      {category}
    </Link>
  );
}
