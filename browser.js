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

async function loginToGmail(page, email, password) {
  const cursor = createCursor(page);

  // Navigate to Gmail login
  await page.goto("https://accounts.google.com/signin", {
    waitUntil: "networkidle",
    timeout: 30000,
  });

  // Wait for the email input
  await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  await delay(1000);

  // Type email with ghost cursor
  await cursor.click('input[type="email"]');
  await delay(500);
  await page.keyboard.type(email, { delay: randomDelay(50, 150) });
  await delay(500);

  // Click Next
  const nextButton = await findButtonByText(page, "Next");
  if (nextButton) {
    await cursor.click(nextButton);
  } else {
    await page.keyboard.press("Enter");
  }

  await delay(3000);

  // Wait for password input
  await page.waitForSelector('input[type="password"]', {
    visible: true,
    timeout: 15000,
  });
  await delay(1000);

  // Type password
  await cursor.click('input[type="password"]');
  await delay(500);
  await page.keyboard.type(password, { delay: randomDelay(50, 150) });
  await delay(500);

  // Click Next for password
  const nextButton2 = await findButtonByText(page, "Next");
  if (nextButton2) {
    await cursor.click(nextButton2);
  } else {
    await page.keyboard.press("Enter");
  }

  // Wait for login to complete
  await delay(5000);
  console.log("[+] Gmail login flow completed. Current URL:", page.url());
}

async function searchGoogleImages(page, keyword) {
  const cursor = createCursor(page);

  // Go to Google Images
  await page.goto("https://www.google.com/imghp", {
    waitUntil: "networkidle",
    timeout: 30000,
  });
  await delay(1500);

  // Accept cookies if dialog appears
  try {
    const acceptBtn = await page.$('button:has-text("Accept all")');
    if (acceptBtn) {
      await cursor.click(acceptBtn);
      await delay(1000);
    }
  } catch (_) {
    // No cookie dialog
  }

  // Find and click the search box
  const searchBox = await page.waitForSelector('textarea[name="q"], input[name="q"]', {
    timeout: 10000,
  });
  await cursor.click(searchBox);
  await delay(500);

  // Type the keyword
  await page.keyboard.type(keyword, { delay: randomDelay(40, 120) });
  await delay(500);

  // Press Enter to search
  await page.keyboard.press("Enter");

  // Wait for results to load
  await page.waitForLoadState("networkidle");
  await delay(3000);

  // Take screenshot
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
