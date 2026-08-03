"use client";

import { useMemo, useState } from "react";
import { markdownToHtml } from "@/lib/markdown";

const DEFAULT_MARKDOWN = `# Welcome to Markdown to PDF

Type your **Markdown** on the left and see a live preview on the right.

## Features

- Split-screen live preview
- GitHub-flavored Markdown (tables, task lists, etc.)
- One-click PDF export

\`\`\`js
function hello() {
  console.log("Hello, PDF!");
}
\`\`\`

| Feature   | Supported |
| --------- | --------- |
| Tables    | Yes       |
| Code      | Yes       |
| Task list | Yes       |

- [x] Write some Markdown
- [ ] Click "Download PDF"
`;

export default function Home() {
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewHtml = useMemo(() => markdownToHtml(markdown), [markdown]);

  async function handleDownload() {
    setError(null);
    setIsDownloading(true);
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markdown }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to generate PDF.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "document.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-6">
        <div>
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Markdown to PDF Converter
          </h1>
          {error && <p className="mt-0.5 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isDownloading && (
            <svg
              className="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          )}
          {isDownloading ? "Generating PDF..." : "Download PDF"}
        </button>
      </header>

      <main className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-2">
        <div className="flex min-h-0 flex-col border-b border-zinc-200 md:border-b-0 md:border-r dark:border-zinc-800">
          <div className="shrink-0 border-b border-zinc-200 bg-white px-4 py-2 text-xs font-medium tracking-wide text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            Markdown
          </div>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            spellCheck={false}
            className="h-full min-h-0 w-full flex-1 resize-none bg-white p-4 font-mono text-sm text-zinc-900 outline-none dark:bg-zinc-950 dark:text-zinc-100"
            placeholder="Type your Markdown here..."
          />
        </div>

        <div className="flex min-h-0 flex-col">
          <div className="shrink-0 border-b border-zinc-200 bg-white px-4 py-2 text-xs font-medium tracking-wide text-zinc-500 uppercase dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            Preview
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto bg-white dark:bg-zinc-950">
            <div
              className="prose prose-zinc dark:prose-invert max-w-none p-6"
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
