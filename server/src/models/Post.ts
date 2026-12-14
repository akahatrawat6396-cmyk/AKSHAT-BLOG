import mongoose, { Document, Schema } from 'mongoose';

export const CATEGORIES = ['MERN', 'TypeScript', 'JavaScript', 'DevOps'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface IPost extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: Category;
  tags: string[];
  published: boolean;
  readingTime: number;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    published: {
      type: Boolean,
      default: false,
      index: true,
    },
    readingTime: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

// Text index to power blog search across title, excerpt, content, and tags
PostSchema.index({
  title: 'text',
  excerpt: 'text',
  content: 'text',
  tags: 'text',
});

// Estimate reading time (~200 words per minute) whenever content changes
PostSchema.pre('save', function (next) {
  if (this.isModified('content')) {
    const words = this.content.trim().split(/\s+/).filter(Boolean).length;
    this.readingTime = Math.max(1, Math.ceil(words / 200));
  }
  next();
});

export const Post = mongoose.model<IPost>('Post', PostSchema);
