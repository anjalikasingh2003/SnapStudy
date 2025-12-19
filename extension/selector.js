/**
 * SELECTOR.JS
 * This script is designed to be idempotent (can be run multiple times).
 */

(function() {
    console.log("Selector script initialized");

    // 1. Clean up any existing UI from previous failed runs
    const existingOverlay = document.getElementById("selection-overlay-ui");
    if (existingOverlay) existingOverlay.remove();

    // 2. State variables
    let startX, startY, selectionBox, overlay;
    let currentTopicId = null;

    // 3. Register listener only once to prevent memory leaks
    if (!window.__selector_listener_active) {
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
        window.__selector_listener_active = true;
    }

    // 4. Signal to background.js that we are ready to receive START_SELECTION
    chrome.runtime.sendMessage({ type: "SELECTOR_READY" });

    function beginSelection() {
        overlay = document.createElement("div");
        overlay.id = "selection-overlay-ui";
        Object.assign(overlay.style, {
            position: "fixed", top: "0", left: "0", width: "100vw", height: "100vh",
            background: "rgba(0,0,0,0.15)", zIndex: "999999999", cursor: "crosshair"
        });
        document.body.appendChild(overlay);

        overlay.addEventListener("mousedown", onDown);
    }

    function onDown(e) {
        startX = e.clientX;
        startY = e.clientY;

        selectionBox = document.createElement("div");
        Object.assign(selectionBox.style, {
            position: "fixed", border: "2px solid #00aaff",
            background: "rgba(0,150,255,0.25)", zIndex: "1000000000", pointerEvents: "none"
        });
        document.body.appendChild(selectionBox);

        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
    }

    function onMove(e) {
        if (!selectionBox) return;
        const rect = {
            left: Math.min(startX, e.clientX),
            top: Math.min(startY, e.clientY),
            width: Math.abs(startX - e.clientX),
            height: Math.abs(startY - e.clientY)
        };
        Object.assign(selectionBox.style, {
            left: rect.left + "px", top: rect.top + "px",
            width: rect.width + "px", height: rect.height + "px"
        });
    }

    function onUp(e) {
        const rect = selectionBox.getBoundingClientRect();
        
        // Cleanup listeners and UI
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        if (selectionBox) selectionBox.remove();
        if (overlay) overlay.remove();

        // Send back to background
        chrome.runtime.sendMessage({
            type: "SELECTION_DONE",
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
            topicId: currentTopicId
        });
    }

    async function cropImage(dataUrl, rect) {
        const dpr = window.devicePixelRatio || 1;
        return new Promise(resolve => {
            const img = new Image();
            img.src = dataUrl;
            img.onload = () => {
                const canvas = document.createElement("canvas");
                // Adjust for High DPI screens
                canvas.width = rect.width * dpr;
                canvas.height = rect.height * dpr;

                const ctx = canvas.getContext("2d");
                ctx.drawImage(
                    img,
                    rect.x * dpr, rect.y * dpr, rect.width * dpr, rect.height * dpr,
                    0, 0, canvas.width, canvas.height
                );
                resolve(canvas.toDataURL("image/png"));
            };
        });
    }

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
        .then(j => console.log("Uploaded successfully:", j))
        .catch(err => console.error("Upload error:", err));
    }
})();