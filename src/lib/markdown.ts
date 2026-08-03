import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";

marked.setOptions({
  gfm: true,
  breaks: true,
});

const SANITIZE_CONFIG = {
  ADD_TAGS: ["input"],
  ADD_ATTR: ["type", "checked", "disabled", "align"],
};

export function markdownToHtml(markdown: string): string {
  const rawHtml = marked.parse(markdown, { async: false }) as string;
  return DOMPurify.sanitize(rawHtml, SANITIZE_CONFIG);
}
