# UBLiVE: Gamified Virtual Reality Library System

> **A Gamified Virtual Reality Digital Twin of the University of Batangas Learning Resource Center (Hilltop Site, Batangas City)**  
> **Bachelor of Science in Computer Science (BSCS) Capstone Thesis · S.Y. 2025–2026**

---

## 📖 Overview

Traditional university library orientations often experience low student attendance and spatial disorientation across large collections. **UBLiVE** reimagines library onboarding by transforming physical orientation into an exploratory, reward-driven 3D virtual environment.

Students can virtually navigate library floors, locate physical book stacks through interactive quests, master the Dewey Decimal classification system, and earn achievements in real-time.

---

## 🏛️ Target Implementation Site
* **Institution**: University of Batangas
* **Facility**: Learning Resource Center (LRC)
* **Location**: Hilltop Site, Batangas City, Philippines

---

## 📐 Architecture & Flow
![UBLiVE Architecture Blueprint](docs/wireframe.png)

---

## ⚡ Core Technical Features

### 1. Adaptive Dual-Mode Engine
* **Immersive 6-DoF VR**: Native support for VR headsets (Meta Quest / PCVR via OpenXR) with interactive hand controllers.
* **Accessible Mobile WebXR**: Smartphone-accessible browser fallback using gyroscope orientation controls and touch virtual joysticks for students without VR equipment.

### 2. Gamification Mechanics
* **Quest-Driven Discovery**: Step-by-step missions guiding new students to key library facilities (periodicals, circulation desk, multimedia lab).
* **Dewey Decimal Mini-Game**: Interactive puzzle mechanics where students categorize 3D book items into correct call number ranges.
* **Progression System**: Real-time XP tracking, rank leveling, collectible badges, and campus leaderboards.

### 3. Normalized Backend & Analytics
* **Relational Schema**: 5 core entities: `Users`, `Quests`, `MiniGames`, `StudentProgress`, and `ActivityReports`.
* **Laravel REST API**: Secure backend handling student authentication, session validation, and progress persistence.
* **MySQL Database**: Optimized indexing for high-frequency quest checkpoint submissions.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **VR / 3D Client** | Unity 3D, C#, WebXR Device API, OpenXR |
| **3D Modeling & Assets** | Blender, Spatial Texturing |
| **Backend API** | Laravel (PHP), RESTful Architecture |
| **Database** | MySQL 8.0 (Normalized Relational Schema) |
| **Methodology** | Agile SDLC (Scrum, Sprints, Usability Evaluation) |
| **Version Control** | Git, GitHub |

---

## 👨‍💻 Authors & Credits
* **Michael John Mauhay Ilagan** — Full-Stack Architecture, Backend Integration, Database Design, Dual-Mode WebXR
* **College of Information and Communications Technology (CICT)**  
* **University of Batangas**, Kumintang Ibaba, Batangas City

---

## 📄 License
This project is an academic capstone thesis developed for the University of Batangas. All rights reserved.
