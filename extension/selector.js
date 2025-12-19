// ===============================
// Prevent double injection
// ===============================
if (window.__selector_loaded_once) {
    console.log("Selector already loaded — skipping");
} else {
    window.__selector_loaded_once = true;

// ===============================
// HANDSHAKE
// ===============================
chrome.runtime.sendMessage({ type: "SELECTOR_READY" });
console.log("Selector content script loaded");

// State
let startX, startY, endX, endY;
let selectionBox, overlay;
let currentTopicId = null;

// Listen for messages
chrome.runtime.onMessage.addListener(async (msg) => {

    if (msg.type === "START_SELECTION") {
        currentTopicId = msg.topicId;
        beginSelection();
    }

    if (msg.type === "CROP_IMAGE") {
        const cropped = await cropImage(msg.dataUrl, msg.rect);
        uploadScreenshot(cropped, msg.topicId);
    }
});

// ===================================================
//  REGION SELECTION (bulletproof version)
// ===================================================
function beginSelection() {
    console.log("Starting region selection");

    // Create overlay
    overlay = document.createElement("div");
    Object.assign(overlay.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.15)",
        zIndex: "999999999",
        cursor: "crosshair"
    });
    document.body.appendChild(overlay);

    // Mouse events on document (reliable)
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
}

function onDown(e) {
    startX = e.clientX;
    startY = e.clientY;

    // Create blue rectangle
    selectionBox = document.createElement("div");
    Object.assign(selectionBox.style, {
        position: "fixed",
        border: "2px solid #00aaff",
        background: "rgba(0,150,255,0.25)",
        zIndex: "1000000000",
        pointerEvents: "none"
    });
    document.body.appendChild(selectionBox);
}

function onMove(e) {
    if (!selectionBox) return;

    endX = e.clientX;
    endY = e.clientY;

    const rect = {
        left: Math.min(startX, endX),
        top: Math.min(startY, endY),
        width: Math.abs(startX - endX),
        height: Math.abs(startY - endY)
    };

    Object.assign(selectionBox.style, {
        left: rect.left + "px",
        top: rect.top + "px",
        width: rect.width + "px",
        height: rect.height + "px"
    });
}

function onUp(e) {
    if (!selectionBox) return;

    // Remove listeners
    document.removeEventListener("mousedown", onDown);
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseup", onUp);

    const rect = selectionBox.getBoundingClientRect();

    selectionBox.remove();
    overlay.remove();

    // Send selection to background
    chrome.runtime.sendMessage({
        type: "SELECTION_DONE",
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
        topicId: currentTopicId
    });

    console.log("SELECTION_DONE sent:", rect);
}

// ===================================================
//  CROP IMAGE
// ===================================================
function cropImage(dataUrl, rect) {
    return new Promise(resolve => {
        const img = new Image();
        img.src = dataUrl;

        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = rect.width;
            canvas.height = rect.height;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(
                img,
                rect.x, rect.y, rect.width, rect.height,
                0, 0, rect.width, rect.height
            );

            resolve(canvas.toDataURL("image/png"));
        };
    });
}

// ===================================================
//  UPLOAD TO BACKEND
// ===================================================
function uploadScreenshot(dataUrl, topicId) {
    fetch("http://localhost:8000/upload_screenshot/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            image_data_url: dataUrl,
            topic_id: topicId,
            timestamp: Date.now().toString()
        })
    })
    .then(r => r.json())
    .then(j => console.log("Uploaded:", j))
    .catch(err => console.error("Upload error:", err));
}

} // end of injection guard
