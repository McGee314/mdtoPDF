const PDF_STYLES = `
  @page {
    size: A4;
    margin: 20mm 18mm;
  }

  * {
    box-sizing: border-box;
  }

  html, body {
    margin: 0;
    padding: 0;
  }

  body {
    font-family: "Inter", Arial, Helvetica, sans-serif;
    font-size: 11pt;
    line-height: 1.6;
    color: #1a1a1a;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }

  h1, h2, h3, h4, h5, h6 {
    font-weight: 600;
    line-height: 1.3;
    margin-top: 1.4em;
    margin-bottom: 0.6em;
    break-after: avoid;
    page-break-after: avoid;
  }

  h1 { font-size: 22pt; border-bottom: 1px solid #ddd; padding-bottom: 0.3em; }
  h2 { font-size: 17pt; border-bottom: 1px solid #eee; padding-bottom: 0.25em; }
  h3 { font-size: 14pt; }
  h4 { font-size: 12pt; }
  h5, h6 { font-size: 11pt; }

  h1:first-child, h2:first-child, h3:first-child {
    margin-top: 0;
  }

  p, ul, ol, blockquote, table, pre {
    margin-top: 0;
    margin-bottom: 0.9em;
  }

  ul, ol {
    padding-left: 1.6em;
  }

  li {
    margin-bottom: 0.25em;
  }

  li > ul, li > ol {
    margin-top: 0.25em;
    margin-bottom: 0;
  }

  a {
    color: #2563eb;
    text-decoration: underline;
    word-break: break-word;
  }

  strong { font-weight: 600; }

  blockquote {
    margin-left: 0;
    padding: 0.2em 1em;
    border-left: 3px solid #d1d5db;
    color: #4b5563;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  code {
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
    font-size: 9.5pt;
    background: #f3f4f6;
    padding: 0.15em 0.4em;
    border-radius: 4px;
    white-space: pre-wrap;
    word-break: break-word;
  }

  pre {
    background: #f3f4f6;
    border-radius: 6px;
    padding: 0.8em 1em;
    overflow-wrap: break-word;
    white-space: pre-wrap;
    word-break: break-word;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  pre code {
    background: none;
    padding: 0;
    font-size: 9.5pt;
    white-space: pre-wrap;
  }

  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 10pt;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  th, td {
    border: 1px solid #d1d5db;
    padding: 0.4em 0.7em;
    text-align: left;
  }

  th {
    background: #f3f4f6;
    font-weight: 600;
  }

  img {
    max-width: 100%;
  }

  hr {
    border: none;
    border-top: 1px solid #ddd;
    margin: 1.5em 0;
  }

  input[type="checkbox"] {
    margin-right: 0.4em;
  }
`;

export function buildPdfHtmlDocument(bodyHtml: string, title = "Document"): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>${PDF_STYLES}</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}
