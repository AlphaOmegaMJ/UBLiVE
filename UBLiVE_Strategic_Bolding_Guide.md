# UBLiVE — Strategic Bolding Guide (Chapters IV & V)
**Manuscript:** *UBLiVE: Gamification Design in a Virtual Reality Library Environment of the University of Batangas*  
**Authors:** Ilagan, Michael John M. & Castillo, Peter John G. (Team Quidditch, BSCS, University of Batangas)  
**Target Scope:** Omega Mini Defense — Chapters IV & V (`PDF pp. 54–96` of the 105-page manuscript)

> **How to Use This Guide in Microsoft Word:** Open your editable `.docx` manuscript, navigate strictly top-to-bottom from `PDF p. 54` to `PDF p. 96`, and apply **Bold (`Ctrl+B` / `Cmd+B`)** ONLY to the exact high-signal phrases listed below. Do not over-bold entire sentences—bolding 2 to 4 surgical anchor phrases per paragraph naturally guides the Dean's eyes straight to the exact counts, technical terms, cardinalities, survey highs/lows, and verbatim hooks you have mastered.

---

## Chapter IV — Objective 1: Gamification & Virtual Library Analysis (`PDF pp. 54–56`)

| PDF Page | Section / Paragraph | Exact Unbolded Phrases to Bold in Word | Why the Dean Looks Here |
| :--- | :--- | :--- | :--- |
| **p. 54** | Chapter IV Intro | **21 modeled Ground Floor and Second Floor sections**, **OPAC, Shelf Browser, Circulation Desk, and Exhibit Readers**, **16 NPC orientation missions**, **0%–100% exploration progress tracking**, **Babylon.js frontend and Google Firebase backend** | Establishes your core system numbers and stack immediately on Page 1 of Chapter IV. |
| **p. 54–55** | Obj 1 — Problem & Mechanics | **low student awareness**, **students, faculty/teachers, and guests**, **initial phase of the Agile methodology**, **guided quests, 16 NPC section orientation missions, interactive mini-games, reward points, and a 0% to 100% library exploration progress tracker** | Directly answers Objective 1 target users, methodology link, and gamification pillars. |
| **p. 55** | Obj 1 — Templates vs. Scratch | **flexible layouts, scalable elements, and media queries**, **pre-made templates**, **overly complex, poorly structured, and not aligned**, **develop the interface from scratch**, **optimizing the desktop version before gradually adapting the design for smaller devices** | Classic Dean trap: why build from scratch and which device came first. |
| **p. 55–56** | Obj 1 — 4 Mechanics & Cloud Data | **quests, minigames, points, and activity tracking**, **structured approach to guide users**, **immediate feedback and rewards**, **cloud-based backend system capable of supporting real-time data updates** | Anchors the 4 selected gamification mechanisms and cloud rationale. |

---

## Chapter IV — Objective 2A: Design Diagrams & Database Schema (`PDF pp. 56–69`)

| PDF Page | Section / Element | Exact Unbolded Phrases to Bold in Word | Why the Dean Looks Here |
| :--- | :--- | :--- | :--- |
| **p. 56–57** | Obj 2 Overview & 21 Areas | **Babylon.js (WebGL 2.0 / WebXR), HTML5, CSS3, modular ES6 JavaScript, Blender 3D assets, and Google Firebase**, **21 authentic UB Library areas**, **Twelve key library zones are mission-gated by resident NPCs**, **100% and unlock the 2F University Museum** | Locks in tech stack, 21 areas, mission-gating, and museum unlock condition. |
| **p. 58–59** | **Figure 2** — Context Diagram | **two external entities, namely the Users and the Admin**, **user selections, email credentials, and gameplay interactions**, **user activity logs, engagement reports, and system status information** | Instant Level 0 Context Diagram recitation (entities, inputs, outputs). |
| **p. 59–61** | **Figure 3** — Level 1 DFD | **1.0 Login/Signup**, **DB1 User Authentication**, **2.0 VR Environment**, **3.0 Quest Interaction**, **DB2 Quest Data**, **4.0 Mini-Game**, **DB3 Mini-Game Data**, **5.0 Progress Tracking**, **DB4 User Progress**, **6.0 Reports/Analytics** | Makes all 6 processes and 4 data stores visually jump off the page in sequence. |
| **p. 61–64** | **Figure 4** — 5-Layer SAD | **five primary layers, namely the Hardware Layer, Processing Layer, Storage Layer, User Layer, and Output Layer**, **WebGL 2.0 and the WebXR Device API**, **.glb / glTF 2.0 format**, **Browser LocalStorage**, **Google Firebase Services (Firebase Authentication and Cloud Firestore)**, **Cloud Firestore Security Rules and HTTPS delivery via Firebase Hosting**, **Virtual Library Environment Display**, **Mini-Game Interface**, **Analytics Dashboard** | Separates client-side LocalStorage vs. cloud Firestore and locks in security defense. |
| **p. 64–65** | **Figure 5** — ERD | **five main entities, namely User, MiniGame, Quest, Progress, and Activity Report**, **one-to-many relationship** (User -> Progress, User -> Activity Report, Quest -> Progress), **unique primary keys and corresponding foreign keys** | Highlights exact entity count and 1:N cardinalities for rapid Dean verification. |
| **p. 66** | **Table 4** — Data Dictionary: User | **user_id serves as the primary key**, **role field determines the type of access and permissions**, **created_at** | Signals PK and access-control role attribute cleanly. |
| **p. 67–69** | **Tables 5–8** — Quest, MiniGame, Progress, Activity Report | **quest_id** (`PK`), **reward_points**, **minigame_id** (`PK`), **quest_id serves as a foreign key**, **progress_id** (`PK`), **user_id, quest_id, and minigame_id fields act as foreign keys**, **report_id** (`PK`), **user_id acts as a foreign key**, **date_time** | Draws the Dean's eye directly to every PK and FK relationship across Tables 5–8. *(Note: Fix typos `quest_tittle`, `Primary Ke`, and `Foreign Ley` in Word before printing!)* |

---

## Chapter IV — Objective 2B: Implemented System Screenshots (`PDF pp. 70–87`)

| PDF Page | Screenshot / Prose | Exact Unbolded Phrases to Bold in Word | Why the Dean Looks Here |
| :--- | :--- | :--- | :--- |
| **p. 70–72** | **Screenshots 1–2** (Check-In & Gazette) | **University of Batangas Maroon, Antique Gold, and Cream Parchment with unified Cinzel and EB Garamond typography**, **display name, University of Batangas email address, and institutional role (Student, Teacher, or Guest)**, **Firebase Authentication**, **Cloud Firestore**, **Browser LocalStorage**, **S.Y. 2025-2026 Virtual Campus Edition**, **three quick-action orientation cards**, **four official quick-access links** | Answers predominant UI color rationale, check-in security flow, and Gazette structure. |
| **p. 71–73** | **Screenshot 3** (Beginner Tutorial) | **four-step interactive tutorial coach**, **Step 1 (Look Around the Library)**, **Step 2 (Walk Around with WASD)**, **Step 3 (First Quest: Meet Guard Ramon)**, **Step 4 (Return a Lost Item to Guard Ramon)**, **Folded Maroon Umbrella** | Locks in exact 4-step sequence for onboarding questions. |
| **p. 73–74** | **Screenshots 4–5** (Courtyard HUD & GPS Map) | **four non-intrusive corner panels**, **0% to 100%**, **GTA-style rotating circular Radar Minimap**, **live GPS route line** | Summarizes HUD anatomy and `[M]` map functionality at a glance. |
| **p. 75–76** | **Screenshots 6–7** (1F Lobby & 4-Bay OPAC) | **Guard Ramon D. Castillo**, **Trisha Mendoza**, **80th Founding Anniversary, the 17 United Nations Sustainable Development Goals (SDGs), the ASEAN Integration Link, and the Gender and Development (GAD) Corner**, **live Depository Lost and Found checklist**, **Title, Author, Subject, Dewey Decimal Call Number, or ISBN**, **3D holographic diamond beacon** | Gives instant recall on the 4 pop-up exhibits and OPAC search/locate flow. |
| **p. 77–78** | **Screenshots 8–9** (Circulation, Periodicals, DR1) | **Chief Librarian Mrs. Paulita A. Javier**, **holding one book at a time**, **verifies the visitor's virtual University of Batangas Student ID**, **wheeled Book Return Cart**, **Alyssa De Guzman**, **Carlo Villanueva** | Covers the borrowing rule, Student ID verification, and return cart workflow. |
| **p. 78–82** | **Screenshots 10–13** (1F East & 2F Stacks) | **Marco Bautista**, **Engr. Mateo Salazar**, **Clara Magbanua**, **Rafael Soriano** (*room-use-only policy*), **Bianca Ramos**, **Prof. Enrique Mercado**, **Ms. Honey Grace D. Magpantay**, **twelve numbered double-sided steel book stacks**, **Dewey Decimal Classification system (000 through 900)**, **Mr. Aguido B. Ebreo**, **Ms. Camille Navarro**, **CBA, CICT, and Nursing and Allied Health** | Anchors NPC names, section policies, and 2F Dewey classification counts. |
| **p. 82–88** | **Screenshots 14–17** (2F Book Return, Wings, Museum, Settings) | **Ms. Marisol D. Villanueva**, **ten stray library books**, **twelve golden-oak reading tables**, **up to five books per trip**, **Gabriel Cruz**, **Bianca Soriano**, **grand mahogany double doors unlock**, **East Archives Gallery and the Grand Hall vitrines**, **Ms. Elena R. Dimaculangan**, **three tabs: Audio, Graphics, and Controls**, **Low, Balanced, High, Ultra**, **Mobile Lite Mode**, **landscape orientation** | Anchors 2F task counts, 100% Museum finale details, and Mobile Lite Mode optimization. |

---

## Chapter IV — Objective 3: ISO 9126 Evaluation & Figures 6–10 (`PDF pp. 88–95`)

| PDF Page | Section / Figure | Exact Unbolded Phrases to Bold in Word | Why the Dean Looks Here |
| :--- | :--- | :--- | :--- |
| **p. 88–89** | Survey Profile (`n = 24`) | **Republic Act No. 10173 (Data Privacy Act of 2012)**, **24 respondents**, **15 University of Batangas students (62.50%)**, **5 librarians and library staff (20.83%)**, **4 guests (16.67%)**, **4-point Likert-scale questionnaire**, **3.26–4.00**, **2.51–3.25**, **11 respondents (45.83%)**, **5 (20.83%)**, **5 (20.83%)**, **3 (12.50%)**, **14 respondents (58.33%)** (*Immersive*), **10 (41.67%)** (*Lite*) | Every single demographic, device, and mode count the Dean asks in verification traps. |
| **p. 89–90** | **Figure 6** — Functionality | **F1, mean = 3.38, SD = 0.88, Strongly Agree**, **F2, mean = 3.25, SD = 0.85, Agree**, **F3, mean = 3.13, SD = 0.85, Agree** *(Tied Lowest Single Item)*, **composite mean of 3.25 (Agree)**, **Haimovitch and Bryant (2020)** | Highlights category mean, tied-lowest item `F3`, and supporting citation. |
| **p. 90–91** | **Figure 7** — Usability | **U1, mean = 3.29, SD = 0.86, Strongly Agree**, **U2, mean = 3.29, SD = 0.86, Strongly Agree**, **U3... mean = 3.13, SD = 0.85, Agree** *(Tied Lowest Single Item)*, **U4, mean = 3.25, SD = 0.85, Agree**, **overall category mean of 3.24 (Agree)** *(Lowest Category)*, **"improve the instructions that can be easily understood"**, **Jamsheer (2022)** | Highlights lowest category (`3.24`), tied-lowest item `U3`, and exact feedback action taken. |
| **p. 92–93** | **Figure 8** — Performance | **P1, mean = 3.25, SD = 0.74, Agree**, **P2, mean = 3.25**, **P3, mean = 3.25**, **P4... mean = 3.21, SD = 0.72, Agree**, **P5, mean = 3.29, SD = 0.75, Strongly Agree**, **composite mean of 3.25 (Agree)**, **Panda and Chakravarty (2024)** | Locks in all 5 performance means and cross-device architecture citation. |
| **p. 93–94** | **Figure 9** — Engagement | **highest-scoring category**, **15 out of 24 respondents strongly agreed**, **E1, mean = 3.54, SD = 0.72, Strongly Agree** *(Highest Single Item)*, **E2, mean = 3.29**, **E3... mean = 3.25**, **E4... mean = 3.33**, **E5... mean = 3.29**, **highest composite mean of 3.34 (Strongly Agree)**, **Jamalzadeh (2023)** | Draws immediate attention to your strongest empirical result (`3.34` and `E1 = 3.54`). |
| **p. 95** | **Figure 10** — Overall Summary | **3.25 (Agree)**, **3.24 (Agree)**, **3.25 (Agree)**, **3.34 (Strongly Agree)**, **all 17 evaluation indicators**, **Overall Grand Mean of 3.27**, **"Strongly Agree" verbal interpretation range (3.26–4.00)** | Instant visual lock on the final bottom-line evaluation numbers. |

---

## Chapter V — Conclusions & Recommendations (`PDF p. 96`)

| PDF Page | Item | Exact Unbolded Verbatim Hook Phrases to Bold in Word |
| :--- | :--- | :--- |
| **p. 96** | **Conclusion 1** | **gamification, spatial wayfinding, and 3D/VR web interaction**, **quests, 16 NPC missions, points, and 0%–100% progress tracking** |
| **p. 96** | **Conclusion 2** | **Babylon.js, Blender, HTML5/CSS3/JS, and Google Firebase**, **all 21 UB Library areas**, **100% 2F Museum finale** |
| **p. 96** | **Conclusion 3** | **ISO 9126 survey of 24 respondents**, **3.25 (Functionality), 3.24 (Usability), 3.25 (Performance), and 3.34 (Engagement)**, **Overall Grand Mean of 3.27 (Strongly Agree)** |
| **p. 96** | **Recommendation 1** | **live institutional ILS API**, **real-time book availability and reservations** |
| **p. 96** | **Recommendation 2** | **Expand the sample size across all UB colleges**, **track physical library visits longitudinally** |
| **p. 96** | **Recommendation 3** | **multi-user avatars and chat in Discussion Rooms 1 and 3** |
| **p. 96** | **Recommendation 4** | **voice narration or AI assistance**, **16 NPC guides and The UBLiVE Gazette** |
| **p. 96** | **Recommendation 5** | **other UB campus facilities**, **admin analytics dashboard for Cloud Firestore data** |
