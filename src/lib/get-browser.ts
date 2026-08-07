import path from "node:path";
import { existsSync } from "node:fs";
import type { Browser } from "puppeteer-core";

const LOCAL_CHROMIUM_CACHE_DIR = path.join(process.cwd(), ".cache", "chromium");

async function findLocalChromePath(): Promise<string> {
  if (process.env.CHROME_EXECUTABLE_PATH) {
    return process.env.CHROME_EXECUTABLE_PATH;
  }

  // Prefer a Chromium build downloaded via `npm run setup:chromium` (see package.json),
  // since not every dev machine has a system Chrome install.
  if (existsSync(LOCAL_CHROMIUM_CACHE_DIR)) {
    const { getInstalledBrowsers } = await import("@puppeteer/browsers");
    const installed = await getInstalledBrowsers({ cacheDir: LOCAL_CHROMIUM_CACHE_DIR });
    if (installed.length > 0) {
      return installed[0].executablePath;
    }
  }

  const systemCandidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  const found = systemCandidates.find((candidate) => existsSync(candidate));
  if (found) {
    return found;
  }

  throw new Error(
    "No local Chrome/Chromium installation found. Run `npm run setup:chromium` to download " +
      "one for local development, or set CHROME_EXECUTABLE_PATH to a Chrome/Chromium executable."
  );
}

// Vercel serverless functions run on Amazon Linux, which has no system Chrome. In that
// environment we use @sparticuz/chromium's prebuilt binary via puppeteer-core. Locally,
// bundling that Linux binary is unnecessary and won't run on macOS/Windows, so we point
// puppeteer-core at a locally installed Chrome/Chromium build instead.

export async function launchBrowser(): Promise<Browser> {
  const puppeteer = await import("puppeteer-core");

  const isServerless = Boolean(
    process.env.VERCEL ||
    process.env.VERCEL_ENV ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.AWS_EXECUTION_ENV
  );

  if (isServerless) {
    try {
      console.log("[launchBrowser] Detected serverless environment, using @sparticuz/chromium-min");
      const chromiumModule = await import("@sparticuz/chromium-min");
      // CJS/ESM interop: require() returns class directly, import() returns { default: class }
      const Chromium = chromiumModule.default ?? chromiumModule;
      
      // @sparticuz/chromium-min doesn't include brotli files. Download from GitHub releases.
      const chromiumPackUrl = "https://github.com/Sparticuz/chromium/releases/download/v147.0.0/chromium-v147.0.0-pack.x64.tar";

      console.log("[launchBrowser] Getting executable path...");
      const execPath = await Chromium.executablePath(chromiumPackUrl);
      console.log("[launchBrowser] Executable path:", execPath);
      console.log("[launchBrowser] Launching browser...");
      return puppeteer.launch({
        args: puppeteer.defaultArgs({ args: Chromium.args, headless: "shell" }),
        defaultViewport: null,
        executablePath: execPath,
        headless: "shell",
      });
    } catch (e) {
      console.warn("@sparticuz/chromium failed:", e);
      throw e;
    }
  }

  return puppeteer.launch({
    executablePath: await findLocalChromePath(),
    headless: true,
  });
}
