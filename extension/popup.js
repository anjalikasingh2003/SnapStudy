const API = "http://localhost:8000";

// Load topics when popup opens
document.addEventListener("DOMContentLoaded", async () => {
    const res = await fetch(`${API}/topics/`);
    const topics = await res.json();

    const select = document.getElementById("topicSelect");
    topics.forEach(t => {
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = t.name;
        select.appendChild(opt);
    });
});

// Capture button
document.getElementById("captureBtn").addEventListener("click", () => {
    const topicId = document.getElementById("topicSelect").value;

    chrome.runtime.sendMessage({
        type: "CAPTURE",
        topicId
    });

    console.log("Popup sent CAPTURE:", topicId);
});
