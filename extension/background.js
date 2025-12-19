console.log("Background worker is running!");

// 🟩 Listen for READY handshake from selector.js
let pendingStartSelection = {};

// Listen for READY handshake from selector.js
chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg.type === "SELECTOR_READY") {
        const tabId = sender.tab.id;
        console.log("Selector READY on tab:", tabId);

        if (pendingStartSelection[tabId]) {
            chrome.tabs.sendMessage(tabId, pendingStartSelection[tabId]);
            // Clear it so we don't accidentally re-trigger
            delete pendingStartSelection[tabId];
        }
    }
});
// Main message handler
chrome.runtime.onMessage.addListener((msg, sender) => {

    if (msg.type === "CAPTURE") {
        chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
            if (!tabs.length) return;
            const tabId = tabs[0].id;

            // 1. Store data FIRST
            pendingStartSelection[tabId] = {
                type: "START_SELECTION",
                topicId: msg.topicId
            };

            console.log("Injecting/Re-triggering selector.js on", tabId);

            // 2. Inject or re-run selector.js
            chrome.scripting.executeScript({
                target: { tabId },
                files: ["selector.js"]
            });
        });
    }

    if (msg.type === "SELECTION_DONE") {
        const { x, y, width, height, topicId } = msg;

        chrome.tabs.captureVisibleTab(null, { format: "png" }, dataUrl => {
            chrome.tabs.sendMessage(sender.tab.id, {
                type: "CROP_IMAGE",
                dataUrl,
                rect: { x, y, width, height },
                topicId
            });
        });
    }
});