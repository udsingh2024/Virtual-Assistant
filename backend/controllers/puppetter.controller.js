import puppeteer from "puppeteer";


let browserInstance = null;
let youtubeTabs = [];


export const openYouTube = async (req, res) => {
  try {
    const { input } = req.body; 
    const query = encodeURIComponent(input); 

    if (!browserInstance) {
      browserInstance = await puppeteer.launch({ headless: false });
    }
    
    const page = await browserInstance.newPage();
    await page.goto(`https://www.youtube.com/results?search_query=${query}`);
    youtubeTabs.push(page);

    res.status(200).json({ message: "YouTube opened successfully!" });
  } catch (err) {
    console.error("ERROR:", err);
    res.status(500).json({ error: "Failed to open YouTube" });
  }
};


export const closeyoutube= async(req, res)=>{
    try {
        if (youtubeTabs.length === 0) {
           return res.status(400).json({ error: "No YouTube tabs are open." });
        }

        for (const tab of youtubeTabs) {
            if (!tab.isClosed()) {
                await tab.close();
            }
        }

        youtubeTabs = [];
        res.status(200).json({ message: "YouTube tabs closed successfully!" });
    }catch (err) {
        console.error("CLOSE ERROR:", err);
        res.status(500).json({ error: "Failed to close YouTube tabs" });
    }
}


export const playYoutube = async (req, res) => {
    try {
        const { input } = req.body;
        const query = encodeURIComponent(input);

        if (!browserInstance) {
            browserInstance = await puppeteer.launch({
                headless: false,
                executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", 
                args: ["--no-sandbox", "--disable-setuid-sandbox"],
            });
        }``

        const page = await browserInstance.newPage();
        await page.goto(`https://www.youtube.com/results?search_query=${query}`, {
            waitUntil: "networkidle2",
            timeout: 0, //  PREVENT TIMEOUT ERRORS
        });

        youtubeTabs.push(page);

        // CLICK FIRST VIDEO RESULT
        await page.waitForSelector("ytd-video-renderer", { timeout: 5000 });
        await page.evaluate(() => {
        const firstVideo = document.querySelector("ytd-video-renderer");
        const link = firstVideo?.querySelector("a#thumbnail");
        if (link) link.click();
        });

        // WAIT FOR VIDEO PAGE TO LOAD
        await new Promise((resolve) => setTimeout(resolve, 5000));

        // TRY TO SKIP AD
        const adInterval = setInterval(async () => {
        try {
            const skipBtn = await page.$(".ytp-ad-skip-button");
            if (skipBtn) {
            await skipBtn.click();
            clearInterval(adInterval);
            }
        } catch (e) {
            console.log("WAITING FOR SKIP BUTTON...");
        }
        }, 1000);

        // STOP CHECKING AFTER 15 SECONDS
        setTimeout(() => clearInterval(adInterval), 15000);

        res.status(200).json({ message: `Playing: ${input}` });
    } catch (err) {
        console.error("PLAY ERROR:", err);
        res.status(500).json({ error: "Failed to play YouTube video" });
    }
};
