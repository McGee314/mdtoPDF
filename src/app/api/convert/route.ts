import { NextRequest, NextResponse } from "next/server";
import { markdownToHtml } from "@/lib/markdown";
import { buildPdfHtmlDocument } from "@/lib/pdf-document";
import { launchBrowser } from "@/lib/get-browser";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_MARKDOWN_LENGTH = 500_000;

export async function POST(request: NextRequest) {
  let markdown: string;

  try {
    const body = await request.json();
    markdown = body?.markdown;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof markdown !== "string" || markdown.trim().length === 0) {
    return NextResponse.json(
      { error: "`markdown` must be a non-empty string." },
      { status: 400 }
    );
  }

  if (markdown.length > MAX_MARKDOWN_LENGTH) {
    return NextResponse.json(
      { error: `Markdown input exceeds the ${MAX_MARKDOWN_LENGTH} character limit.` },
      { status: 413 }
    );
  }

  const bodyHtml = markdownToHtml(markdown);
  const htmlDocument = buildPdfHtmlDocument(bodyHtml, "Document");

  let browser;
  try {
    console.log("[convert] Launching browser...");
    browser = await launchBrowser();
    console.log("[convert] Browser launched, creating page...");
    const page = await browser.newPage();
    console.log("[convert] Setting content...");
    await page.setContent(htmlDocument, { waitUntil: "load" });
    console.log("[convert] Generating PDF...");
    const pdfBuffer = await page.pdf({
      format: "a4",
      printBackground: true,
      preferCSSPageSize: true,
    });
    console.log("[convert] PDF generated, size:", pdfBuffer.length);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="document.pdf"',
        "Content-Length": String(pdfBuffer.length),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("PDF generation failed:", message, error);
    return NextResponse.json(
      { error: `Failed to generate PDF: ${message}` },
      { status: 500 }
    );
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
