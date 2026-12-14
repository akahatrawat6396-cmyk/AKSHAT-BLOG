import {
  Bold,
  Code,
  FileCode2,
  Heading2,
  Italic,
  Link as LinkIcon,
  List,
} from 'lucide-react';
import { useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function insertSnippet(before: string, after = '', placeholder = '') {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const nextValue =
      value.slice(0, start) + before + selected + after + value.slice(end);

    onChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + before.length + selected.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  }

  const tools = [
    {
      label: 'Heading',
      icon: Heading2,
      action: () => insertSnippet('\n## ', '\n', 'Heading'),
    },
    {
      label: 'Bold',
      icon: Bold,
      action: () => insertSnippet('**', '**', 'bold text'),
    },
    {
      label: 'Italic',
      icon: Italic,
      action: () => insertSnippet('*', '*', 'italic text'),
    },
    {
      label: 'Inline Code',
      icon: Code,
      action: () => insertSnippet('`', '`', 'code'),
    },
    {
      label: 'Code Block',
      icon: FileCode2,
      action: () => insertSnippet('\n```ts\n', '\n```\n', '// code here'),
    },
    {
      label: 'Link',
      icon: LinkIcon,
      action: () => insertSnippet('[', '](https://example.com)', 'link text'),
    },
    {
      label: 'List',
      icon: List,
      action: () => insertSnippet('\n- ', '', 'List item'),
    },
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1 rounded-t-lg border border-slate-700 bg-slate-900 px-2 py-1.5">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.label}
              type="button"
              title={tool.label}
              onClick={tool.action}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tool.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-medium text-slate-400">Markdown</p>
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={16}
            required
            placeholder="Write your article in Markdown..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <p className="mb-1 text-xs font-medium text-slate-400">
            Live Preview
          </p>
          <div className="prose prose-invert prose-sky h-[24.5rem] max-w-none overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-sm">
            {value.trim() ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
              >
                {value}
              </ReactMarkdown>
            ) : (
              <p className="text-slate-500">
                Markdown preview will appear here...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
