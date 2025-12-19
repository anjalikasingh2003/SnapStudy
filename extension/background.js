console.log("Background worker is running!");

// 🟩 Listen for READY handshake from selector.js
let pendingStartSelection = {};

chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg.type === "SELECTOR_READY") {
        const tabId = sender.tab.id;

        console.log("Selector READY on tab:", tabId);

        if (pendingStartSelection[tabId]) {
            chrome.tabs.sendMessage(tabId, pendingStartSelection[tabId]);
            delete pendingStartSelection[tabId];
        }
    }
});

// 🟦 Main message handler
chrome.runtime.onMessage.addListener((msg, sender) => {

    // ---------- STEP 1: Popup sends CAPTURE ----------
    if (msg.type === "CAPTURE") {

        chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
            if (!tabs.length) return;
            const tabId = tabs[0].id;

            console.log("Injecting selector.js on", tabId);

            // Inject selector.js manually to ensure correct frame
            chrome.scripting.executeScript({
                target: { tabId },
                files: ["selector.js"]
            });

            // Store START_SELECTION until selector.js says READY
            pendingStartSelection[tabId] = {
                type: "START_SELECTION",
                topicId: msg.topicId
            };
        });

        return;
    }

    // ---------- STEP 2: Selector sends SELECTION_DONE ----------
    if (msg.type === "SELECTION_DONE") {
        console.log("Selection Done:", msg);

        const { x, y, width, height, topicId } = msg;

        chrome.tabs.captureVisibleTab(null, { format: "png" }, dataUrl => {
            console.log("Forwarding full screenshot to selector.js");

            chrome.tabs.sendMessage(sender.tab.id, {
                type: "CROP_IMAGE",
                dataUrl,
                rect: { x, y, width, height },
                topicId
            });
        });
    }
});
