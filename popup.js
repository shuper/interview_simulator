document.getElementById('pickBtn').addEventListener('click', async () => {
    const statusDiv = document.getElementById('status');
    statusDiv.textContent = "Scanning...";

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab.url.includes('leetcode.com/studyplan/top-interview-150')) {
        statusDiv.textContent = "Redirecting to Top 150 list...";
        chrome.tabs.create({ url: 'https://leetcode.com/studyplan/top-interview-150/' });
        return;
    }

    // Inject content script to scrape
    try {
        const results = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
        });

        // results[0].result contains the return value of the last expression in content.js
        const data = results[0].result;

        if (data && data.links && data.links.length > 0) {
            statusDiv.textContent = `Found ${data.count} unsolved. Picking...`;

            const randomLink = data.links[Math.floor(Math.random() * data.links.length)];

            // Navigate
            chrome.tabs.update(tab.id, { url: randomLink });
            window.close(); // Close popup
        } else {
            statusDiv.textContent = "No unsolved problems found (or parsing error).";
        }

    } catch (err) {
        statusDiv.textContent = "Error: " + err.message;
        console.error(err);
    }
});
