const express = require("express");
const path = require("path");
const { initBrowser, loginToGmail, searchGoogleImages } = require("./browser");

const app = express();
app.use(express.json());

// Serve screenshots statically
app.use("/screenshots", express.static(path.join(__dirname, "screenshots")));

let browserContext = null;
let page = null;

app.post("/login", async (req, res) => {
  try {
    const {
      email = "WillaRogeriq4fv@alazhs.org",
      password = "Phat3479",
    } = req.body || {};

    if (!page) {
      console.log("[*] Launching browser...");
      const result = await initBrowser();
      browserContext = result.context;
      page = result.page;
    }

    console.log("[*] Logging into Gmail...");
    await loginToGmail(page, email, password);
    console.log("[+] Gmail login completed.");
    res.json({ success: true, message: "Logged into Gmail successfully" });
  } catch (err) {
    console.error("[-] Login failed:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/search", async (req, res) => {
  try {
    const keyword = req.query.keyword || req.query.q;
    if (!keyword) {
      return res
        .status(400)
        .json({ success: false, error: 'Missing "keyword" query parameter' });
    }

    if (!page) {
      console.log("[*] No active browser session, launching...");
      const result = await initBrowser();
      browserContext = result.context;
      page = result.page;
    }

    console.log(`[*] Searching Google Images for: "${keyword}"`);
    const screenshotPath = await searchGoogleImages(page, keyword);
    console.log(`[+] Screenshot saved: ${screenshotPath}`);

    const filename = path.basename(screenshotPath);
    res.json({
      success: true,
      keyword,
      screenshot: `/screenshots/${filename}`,
      message: `Screenshot taken for "${keyword}"`,
    });
  } catch (err) {
    console.error("[-] Search failed:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/screenshot/:filename", (req, res) => {
  const filePath = path.join(__dirname, "screenshots", req.params.filename);
  res.sendFile(filePath);
});

app.post("/close", async (req, res) => {
  try {
    if (browserContext) {
      await browserContext.close();
      browserContext = null;
      page = null;
    }
    res.json({ success: true, message: "Browser closed" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`[*] Server running on http://localhost:${PORT}`);
  console.log(`[*] POST /login         - Login to Gmail`);
  console.log(`[*] GET  /search?keyword=cats - Search Google Images`);
  console.log(`[*] POST /close         - Close browser`);
});
