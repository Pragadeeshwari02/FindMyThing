<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:48e6ad,100:ffb547&height=230&section=header&text=FindMyThing&fontSize=64&fontColor=0a1114&animation=fadeIn&fontAlignY=38&desc=AI%20Visual%20Memory%20System&descAlignY=60&descSize=22" alt="FindMyThing banner" />

<a href="https://github.com/Pragadeeshwari02/FindMyThing">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1200&color=48E6AD&center=true&vCenter=true&width=760&lines=Never+lose+track+of+your+things.;Detect+%E2%86%92+Track+%E2%86%92+Remember+%E2%86%92+Search;Real-time+YOLO11+object+detection;Persistent+tracking+IDs+with+ByteTrack;Ask+%22where+did+I+leave+my+phone%3F%22" alt="Typing animation" />
</a>

<br/>

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![YOLO11](https://img.shields.io/badge/YOLO11-FFB547?style=for-the-badge&logoColor=black&logo=ultralytics)
![WebSocket](https://img.shields.io/badge/WebSocket-Real--time-48E6AD?style=for-the-badge)

![Status](https://img.shields.io/badge/status-MVP-ffb547?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-48e6ad?style=flat-square)
![Made with love](https://img.shields.io/badge/made%20with-%E2%9D%A4-ff7777?style=flat-square)

**An AI-powered computer vision app that detects, tracks and remembers objects in real-world environments, so you can find them later.**

[Features](#-features) · [How it works](#-how-it-works) · [Tech stack](#-tech-stack) · [Quick start](#-quick-start) · [API](#-api-reference) · [Developer](#-meet-the-developer)

</div>

---

## 💡 The problem

Everyone has asked *"where did I leave my phone?"* **FindMyThing** turns an ordinary webcam into a visual memory. It watches, recognises objects, remembers where each one was last seen and answers when you search for it.

---

## 🎬 Demo

<div align="center">

> 📸 Add a screenshot or a short GIF of the app here.

```text
docs/demo.gif
```

<!-- Replace with: <img src="docs/demo.gif" width="800" alt="FindMyThing demo" /> -->

</div>

---

## ✨ Features

| | Feature | What it does |
|---|---|---|
| 🎥 | **Real-time detection** | Streams webcam frames to the backend and draws labelled boxes live |
| 🆔 | **Persistent tracking IDs** | Keeps the same ID for the same object across frames with ByteTrack |
| 🧠 | **Visual memory** | Stores each object's last position and last-seen time |
| 🔎 | **Last-seen search** | Type "cell phone" and get its position, ID and time |
| 🕒 | **Sighting history** | A timeline of recent object sightings |
| 📊 | **Live dashboard** | Current objects, unique tracked IDs and memory record counts |
| 🧩 | **AI-ready architecture** | Clean separation so models and features can be swapped or extended |
| 🔒 | **Local processing** | Runs on your own machine, with no cloud vision service needed |

---

## 🧭 How it works

```mermaid
flowchart LR
    A[🎥 Browser webcam] -->|JPEG frames over WebSocket| B[⚡ FastAPI backend]
    B --> C[🤖 YOLO11 detection]
    C --> D[🆔 ByteTrack tracking]
    D --> E[(🗄️ MongoDB memory)]
    D -->|boxes + IDs| A
    F[🔎 Search query] -->|REST API| E
    E -->|last seen position and time| F
```

1. **Capture** – the browser sends a compressed frame about every 0.4 seconds.
2. **Detect** – YOLO11 finds objects and returns boxes, names and confidence.
3. **Track** – ByteTrack assigns every object a persistent tracking ID.
4. **Remember** – last position and time are saved in MongoDB.
5. **Search** – look up any object and get where and when it was last seen.

---

## 🛠 Tech stack

<div align="center">

| Layer | Technology |
|---|---|
| **Language** | Python, JavaScript |
| **Backend** | FastAPI, Uvicorn, WebSockets |
| **Computer vision** | YOLO11, OpenCV |
| **Tracking** | ByteTrack |
| **Database** | MongoDB |
| **Frontend** | HTML5, CSS3, Canvas API, getUserMedia |

</div>

---

## 🚀 Quick start

<details open>
<summary><b>1. Clone and set up</b></summary>

```bash
git clone https://github.com/Pragadeeshwari02/FindMyThing.git
cd FindMyThing

python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

</details>

<details open>
<summary><b>2. Configure the environment</b></summary>

Create a `.env` file in the project root and set your values (names may differ in your project):

```env
MONGODB_URI=mongodb://localhost:27017
DATABASE_NAME=findmything
```

</details>

<details open>
<summary><b>3. Start MongoDB and run the server</b></summary>

```bash
# make sure MongoDB is running, then:
uvicorn app.main:app --reload
```

Open **http://127.0.0.1:8000**, click **Start Camera** and allow camera access.

</details>

> 💡 Camera access works on `localhost` or over HTTPS.

---

## 📡 API reference

Interactive docs: **http://127.0.0.1:8000/docs**

| Type | Endpoint | Purpose |
|---|---|---|
| `WS` | `/ws/detect` | Send frames, receive detections in real time |
| `POST` | `/api/search/` | Search the visual memory for an object |
| `GET` | `/api/memory/` | List all stored memory records |
| `GET` | `/api/search/events` | Get recent sighting events |

<details>
<summary><b>Example search request</b></summary>

```json
POST /api/search/
{ "query": "cell phone" }
```

```json
{
  "found": true,
  "object_name": "cell phone",
  "tracking_id": 3,
  "last_position": { "x": 0.42, "y": 0.61 },
  "last_seen": "2026-12-14T10:32:08"
}
```

</details>

---

## 🗂 Project structure

> Adjust this to match your repository.

```text
FindMyThing/
├── app/
│   ├── main.py          # FastAPI entry point
│   ├── routers/         # REST and WebSocket routes
│   ├── services/        # detection, tracking, memory logic
│   └── database/        # MongoDB connection
├── static/
│   ├── app.js           # camera, WebSocket and UI logic
│   └── style.css        # theme and layout
├── templates/
│   └── index.html       # main interface
├── requirements.txt
└── README.md
```

---

## 🗺 Roadmap

- [x] Real-time webcam detection
- [x] Persistent object tracking
- [x] Visual memory and last-seen search
- [x] Sighting timeline
- [ ] Natural-language search ("where are my keys?")
- [ ] Multi-camera support
- [ ] Zone-based alerts when an object leaves a region
- [ ] Mobile-friendly PWA
- [ ] Docker deployment

---

## 📌 Project status

**Initial development – local computer vision MVP.** Core detection, tracking, memory and search work end to end. Contributions and ideas are welcome.

---

## 👩‍💻 Meet the developer

<div align="center">

### **Pragadeeshwari R R**

Software Developer at **AIforBusiness** · Final-year B.E. Computer Science and Engineering

<a href="https://github.com/Pragadeeshwari02"><img src="https://img.shields.io/badge/GitHub-Pragadeeshwari02-181717?style=for-the-badge&logo=github" alt="GitHub" /></a>
<a href="mailto:pragadeeshwarirajkumar@gmail.com"><img src="https://img.shields.io/badge/Email-Contact%20me-EA4335?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" /></a>
<a href="https://www.linkedin.com/in/YOUR-LINKEDIN-ID"><img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>

</div>

---

<div align="center">

⭐ **If you like this project, please give it a star.** ⭐

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=16&pause=1500&color=FFB547&center=true&vCenter=true&width=520&lines=Built+with+Python%2C+FastAPI+%26+YOLO11;Thanks+for+visiting+%F0%9F%91%8B" alt="Footer typing" />

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:ffb547,100:48e6ad&height=110&section=footer" alt="footer wave" />

</div>