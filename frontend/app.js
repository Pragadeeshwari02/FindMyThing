/* =========================================================
   FindMyThing - app.js
   PART 1: original detection / memory / search logic (unchanged)
   PART 2: UI enhancements (navigation, timer, chips, contact)
   ========================================================= */

/* ---------------------------------------------------------
   PART 1: CORE LOGIC
   --------------------------------------------------------- */
const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");

let stream = null;
let socket = null;
let sending = false;

const trackedIDs = new Set();

const status = document.getElementById("status");
const message = document.getElementById("camera-message");

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

document.getElementById("startBtn").onclick = startCamera;
document.getElementById("stopBtn").onclick = stopCamera;
document.getElementById("searchBtn").onclick = searchObject;

async function startCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: 640,
                height: 480
            }
        });

        video.srcObject = stream;
        await video.play();

        canvas.width = 640;
        canvas.height = 480;

        const protocol = location.protocol === "https:" ? "wss:" : "ws:";

        socket = new WebSocket(
            `${protocol}//${location.host}/ws/detect`
        );

        socket.onopen = () => {
            status.textContent = "● Connected";
            status.style.color = "#5ee6a0";
            message.style.display = "none";
            sendFrames();
        };

        socket.onmessage = event => {
            const data = JSON.parse(event.data);
            renderDetections(data.detections);
        };

        socket.onclose = () => {
            status.textContent = "● Offline";
            status.style.color = "#ff7777";
        };

        socket.onerror = () => {
            status.textContent = "● Connection error";
        };

    } catch (error) {
        alert("Unable to start camera: " + error.message);
    }
}

async function sendFrames() {
    if (sending) return;
    sending = true;

    while (
        socket &&
        socket.readyState === WebSocket.OPEN &&
        stream
    ) {
        const frame = document.createElement("canvas");

        frame.width = 640;
        frame.height = 480;

        const frameContext = frame.getContext("2d");
        frameContext.drawImage(video, 0, 0, 640, 480);

        const blob = await new Promise(resolve =>
            frame.toBlob(resolve, "image/jpeg", 0.65)
        );

        if (blob && socket.readyState === WebSocket.OPEN) {
            socket.send(await blob.arrayBuffer());
        }

        await new Promise(resolve => setTimeout(resolve, 400));
    }

    sending = false;
}

function renderDetections(items) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const list = document.getElementById("detections");

    list.innerHTML = "";

    items.forEach(item => {
        const {x, y, width, height} = item;

        ctx.strokeStyle = "#48e6ad";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);

        ctx.fillStyle = "#48e6ad";
        ctx.font = "14px Arial";
        ctx.fillText(
            `${item.object_name} #${item.tracking_id ?? "?"}`,
            x,
            Math.max(15, y - 5)
        );

        if (item.tracking_id !== null) {
            trackedIDs.add(item.tracking_id);
        }

        const card = document.createElement("div");
        card.className = "object-card";

        card.innerHTML = `
            <strong>${escapeHTML(item.object_name)}</strong>
            <br>
            <small>
                ID: ${item.tracking_id ?? "Unknown"}
                | Confidence: ${(item.confidence * 100).toFixed(1)}%
            </small>
        `;

        list.appendChild(card);
    });

    if (!items.length) {
        list.textContent = "No objects currently detected.";
    }

    document.getElementById("objectCount").textContent = items.length;
    document.getElementById("trackCount").textContent = trackedIDs.size;

    refreshMemory();
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }

    if (socket) {
        socket.close();
        socket = null;
    }

    video.srcObject = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    message.style.display = "grid";

    status.textContent = "● Offline";
    status.style.color = "#ff7777";
}

async function searchObject() {
    const query = document.getElementById("searchInput").value.trim();

    if (!query) return;

    const response = await fetch("/api/search/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({query})
    });

    const result = await response.json();
    const output = document.getElementById("searchResult");

    if (!result.found) {
        output.textContent = result.message;
        return;
    }

    output.innerHTML = `
        <div class="object-card">
            <h3>${escapeHTML(result.object_name)} found in memory</h3>
            <p>Last seen position:
            X: ${(result.last_position.x * 100).toFixed(1)}%,
            Y: ${(result.last_position.y * 100).toFixed(1)}%</p>
            <p>Tracking ID: ${result.tracking_id}</p>
            <p>Last seen: ${escapeHTML(result.last_seen)}</p>
        </div>
    `;
}

async function refreshMemory() {
    try {
        const response = await fetch("/api/memory/");
        const data = await response.json();

        const container = document.getElementById("memories");

        container.innerHTML = "";

        document.getElementById("memoryCount").textContent =
            data.memories.length;

        data.memories.forEach(item => {
            const card = document.createElement("div");
            card.className = "object-card";

            card.innerHTML = `
                <strong>${escapeHTML(item.object_name)}</strong>
                <br>
                <small>ID: ${item.tracking_id}</small>
                <br>
                <small>
                    Last seen: ${escapeHTML(
                        new Date(item.last_seen).toLocaleString()
                    )}
                </small>
            `;

            container.appendChild(card);
        });

        refreshEvents();

    } catch (error) {
        console.error(error);
    }
}

async function refreshEvents() {
    try {
        const response = await fetch("/api/search/events");
        const data = await response.json();

        const container = document.getElementById("events");
        container.innerHTML = "";

        data.events.forEach(item => {
            const card = document.createElement("div");
            card.className = "object-card";

            card.innerHTML = `
                <strong>${escapeHTML(item.object_name)}</strong>
                <br>
                <small>
                    ID: ${item.tracking_id} |
                    ${escapeHTML(
                        new Date(item.timestamp).toLocaleString()
                    )}
                </small>
            `;

            container.appendChild(card);
        });

    } catch (error) {
        console.error(error);
    }
}

refreshMemory();
setInterval(refreshMemory, 5000);


/* ---------------------------------------------------------
   PART 2: UI ENHANCEMENTS
   Everything below is optional UI polish. It only adds
   behaviour around the core logic and never changes it.
   --------------------------------------------------------- */
(function () {
    const DEV_EMAIL = "pragadeeshwarirajkumar@gmail.com";

    /* ---- Toast helper ---- */
    const toast = document.getElementById("toast");
    let toastTimer = null;

    function showToast(text) {
        if (!toast) return;
        toast.textContent = text;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
    }

    /* ---- Mobile navigation menu ---- */
    const navToggle = document.getElementById("navToggle");
    const navLinks = document.getElementById("navLinks");

    function closeMenu() {
        if (!navLinks || !navToggle) return;
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener("click", () => {
            const open = navLinks.classList.toggle("open");
            navToggle.setAttribute("aria-expanded", String(open));
        });

        navLinks.querySelectorAll("a").forEach(link =>
            link.addEventListener("click", closeMenu)
        );

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") closeMenu();
        });
    }

    /* ---- Highlight the nav link of the section in view ---- */
    const links = Array.from(document.querySelectorAll(".nav-link"));
    const sectionMap = new Map();

    links.forEach(link => {
        const id = link.getAttribute("href").slice(1);
        const section = document.getElementById(id);
        if (section) sectionMap.set(section, link);
    });

    if ("IntersectionObserver" in window && sectionMap.size) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    links.forEach(l => l.classList.remove("active"));
                    const active = sectionMap.get(entry.target);
                    if (active && !active.classList.contains("nav-cta")) {
                        active.classList.add("active");
                    }
                }
            });
        }, {rootMargin: "-45% 0px -50% 0px"});

        sectionMap.forEach((_, section) => observer.observe(section));
    }

    /* ---- Camera session timer (reads the core 'stream' variable) ---- */
    const sessionTime = document.getElementById("sessionTime");
    let seconds = 0;

    setInterval(() => {
        if (typeof stream !== "undefined" && stream) {
            seconds++;
        } else {
            seconds = 0;
        }

        if (sessionTime) {
            const m = String(Math.floor(seconds / 60)).padStart(2, "0");
            const s = String(seconds % 60).padStart(2, "0");
            sessionTime.textContent = `${m}:${s}`;
        }
    }, 1000);

    /* ---- Toast feedback when the camera starts or stops ---- */
    const startBtn = document.getElementById("startBtn");
    const stopBtn = document.getElementById("stopBtn");

    if (startBtn) {
        startBtn.addEventListener("click", () =>
            setTimeout(() => {
                if (typeof stream !== "undefined" && stream) {
                    showToast("Camera started");
                }
            }, 1200)
        );
    }

    if (stopBtn) {
        stopBtn.addEventListener("click", () => showToast("Camera stopped"));
    }

    /* ---- Quick search chips + Enter key ---- */
    const searchInput = document.getElementById("searchInput");

    document.querySelectorAll(".chip").forEach(chip => {
        chip.addEventListener("click", () => {
            if (!searchInput) return;
            searchInput.value = chip.dataset.q;
            searchObject();
        });
    });

    if (searchInput) {
        searchInput.addEventListener("keydown", e => {
            if (e.key === "Enter") searchObject();
        });
    }

    /* ---- Copy email button ---- */
    const copyBtn = document.getElementById("copyEmail");

    if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(DEV_EMAIL);
                showToast("Email address copied");
            } catch (err) {
                showToast("Copy failed. Please copy it manually.");
            }
        });
    }

    /* ---- Contact form: opens the user's email app with a filled message ---- */
    const form = document.getElementById("contactForm");
    const note = document.getElementById("formNote");

    if (form) {
        form.addEventListener("submit", e => {
            e.preventDefault();

            const name = document.getElementById("cName").value.trim();
            const email = document.getElementById("cEmail").value.trim();
            const msg = document.getElementById("cMessage").value.trim();

            const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

            if (!name || !emailOk || !msg) {
                note.textContent = "Please enter your name, a valid email and a message.";
                note.classList.add("error");
                return;
            }

            note.classList.remove("error");
            note.textContent = "Opening your email app...";

            const subject = encodeURIComponent(`FindMyThing message from ${name}`);
            const body = encodeURIComponent(`${msg}\n\nFrom: ${name}\nReply to: ${email}`);

            window.location.href = `mailto:${DEV_EMAIL}?subject=${subject}&body=${body}`;
            showToast("Email draft ready");
        });
    }

    /* ---- Footer year ---- */
    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
})();