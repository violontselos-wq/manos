const { chromium } = require("patchright");
const { createCursor } = require("ghost-cursor-patchright-core");
const path = require("path");
const fs = require("fs");

const SCREENSHOTS_DIR = path.join(__dirname, "screenshots");
const USER_DATA_DIR = path.join(__dirname, ".browser-data");

if (!fs.existsSync(SCREENSHOTS_DIR)) fs.mkdirSync(SCREENSHOTS_DIR);

async function initBrowser() {
  const context = await chromium.launchPersistentContext(USER_DATA_DIR, {
    channel: "chrome",
    headless: false,
    viewport: null,
    args: [
      "--no-first-run",
      "--no-sandbox",
      "--disable-blink-features=AutomationControlled",
      "--start-maximized",
    ],
  });

  const page = context.pages()[0] || (await context.newPage());
  return { context, page };
}

async function safeClick(cursor, page, selector) {
  try {
    await cursor.click(selector);
  } catch {
    if (typeof selector === "string") {
      await page.click(selector);
    } else {
      await selector.click();
    }
  }
}

async function loginToGmail(page, email, password) {
  const cursor = createCursor(page);

  await page.goto("https://accounts.google.com/signin", {
    waitUntil: "networkidle",
    timeout: 30000,
  });

  await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  await delay(1000);

  await safeClick(cursor, page, 'input[type="email"]');
  await delay(500);
  await page.keyboard.type(email, { delay: randomDelay(50, 150) });
  await delay(500);

  const nextButton = await findButtonByText(page, "Next");
  if (nextButton) {
    await safeClick(cursor, page, nextButton);
  } else {
    await page.keyboard.press("Enter");
  }

  await delay(3000);

  await page.waitForSelector('input[type="password"]', {
    visible: true,
    timeout: 15000,
  });
  await delay(1000);

  await safeClick(cursor, page, 'input[type="password"]');
  await delay(500);
  await page.keyboard.type(password, { delay: randomDelay(50, 150) });
  await delay(500);

  const nextButton2 = await findButtonByText(page, "Next");
  if (nextButton2) {
    await safeClick(cursor, page, nextButton2);
  } else {
    await page.keyboard.press("Enter");
  }

  await delay(5000);
  console.log("[+] Gmail login flow completed. Current URL:", page.url());
}

async function searchGoogleImages(page, keyword) {
  const cursor = createCursor(page);

  await page.goto("https://www.google.com/imghp", {
    waitUntil: "networkidle",
    timeout: 30000,
  });
  await delay(2000);

  // Accept cookies if dialog appears
  try {
    const acceptBtn = await page.$('button:has-text("Accept all")');
    if (acceptBtn) {
      await safeClick(cursor, page, acceptBtn);
      await delay(1000);
    }
  } catch (_) {
    // No cookie dialog
  }

  // Click the search box using page.click (more reliable for textarea)
  const searchSelector = 'textarea[name="q"], input[name="q"]';
  await page.waitForSelector(searchSelector, { timeout: 10000 });
  await page.click(searchSelector);
  await delay(500);

  // Move the ghost cursor nearby for human-like appearance
  try {
    await cursor.moveTo({ x: 512, y: 345 });
  } catch (_) {
    // cursor move is optional
  }

  await page.keyboard.type(keyword, { delay: randomDelay(40, 120) });
  await delay(800);

  await page.keyboard.press("Enter");

  await page.waitForLoadState("networkidle");
  await delay(3000);

  const timestamp = Date.now();
  const sanitized = keyword.replace(/[^a-zA-Z0-9]/g, "_");
  const filename = `${sanitized}_${timestamp}.png`;
  const screenshotPath = path.join(SCREENSHOTS_DIR, filename);

  await page.screenshot({ path: screenshotPath, fullPage: false });
  return screenshotPath;
}

async function findButtonByText(page, text) {
  try {
    const btn = await page.$(`button:has-text("${text}"), div[role="button"]:has-text("${text}")`);
    return btn;
  } catch {
    return null;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelay(min, max) {
  return Math.floor(Math.random() * (max - min) + min);
}

module.exports = { initBrowser, loginToGmail, searchGoogleImages };
