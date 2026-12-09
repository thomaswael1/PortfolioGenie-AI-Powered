# 🚀 PortfolioGenie
**Cohort / Group Code:** `YAT851B_CAI5_SWD2_S4_DEPI5`

---

## 💡 Project Idea
**PortfolioGenie** helps junior developers turn messy GitHub repositories into clean, recruiter-ready portfolios without the headache of writing copy from scratch. By analyzing actual code activity and repositories via the GitHub API, the platform leverages **Groq AI** and prompt engineering to craft sharp, SEO-optimized project breakdowns and an authentic "About Me" section, paired with a dynamic multi-step builder and live preview.

### Tech Stack
- **Frontend:** React, TypeScript, Vite, React Router, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript (RESTful APIs)
- **AI & Integrations:** Groq API (LLM), GitHub REST API
- **Deployment & Tooling:** Vercel, Docker

---

## 👥 Team Members
- توماس وائل عريان رزق الله (Thomas Wael Erian)
- مهند احمد حسن صالح (Mohanad Ahmed Hassan)
- جنى أيمن حازم مصطفى (Jana Ayman Hazem)
- فاطمة الزهراء محمد محمود أبو طالب (Fatma El-Zahraa Mohamed Mahmoud)
- يوسف أيمن محمود عبد المغيث (Youssef Ayman Mahmoud)
- أحمد محمد إبراهيم محمد (Ahmed Mohamed Ibrahim)

---

## 📅 Work Plan (4-Week Roadmap)
* **Week 1 — Foundation & Setup:** Initialize the Vite + React + TypeScript repository, configure environment variables (`.env.example`), design UI/UX wireframes, and finalize API contracts.
* **Week 2 — Core Features & AI Integration:** Build the multi-step form using React Hooks (`useState`, `useEffect`), develop backend routes/services, and engineer Groq AI prompts for bios and project summaries.
* **Week 3 — Integration & Live Preview:** Connect frontend with backend APIs (`aiApi.ts`), implement real-time live preview and theme switching, and handle loading/error states. *(Feature Freeze at Day 21)*
* **Week 4 — Testing, Deployment & Delivery:** Run test suites (`tests/`), configure Vercel deployment (`vercel.json`), clean code review, and finalize documentation (`PROJECT_FILES_AR.md` / `PROJECT_FILES_EN.md`).

---

## 🛠️ Roles & Responsibilities
*(Workstreams distributed across the 6-member team)*

| Track | Key Responsibilities |
| :--- | :--- |
| **Frontend Lead** | Multi-step form logic (`useState`, `useEffect`, custom hooks), React Router navigation, and Live Preview state management. |
| **UI/UX & Styling** | Wireframes, developer-focused aesthetics, responsive design, accessibility, and portfolio themes. |
| **Backend & Auth** | RESTful APIs with Node.js & Express (`routes/`, `services/`), authentication, and user/portfolio data management. |
| **AI & GitHub Integration** | Fetching repository data via GitHub API and crafting/optimizing Groq LLM prompts for SEO and "About Me" generation. |
| **DevOps & Deployment** | Environment configuration, Vercel deployment setup (`vercel.json`), and build optimization (`vite.config.js`). |
| **QA & Documentation** | Automated/API testing (`tests/`), Git branch/PR management, and Capstone documentation. |

---

## 📊 Key Performance Indicators (KPIs)
- **AI Generation Speed:** Complete portfolio content generation via Groq API in under `3 seconds`.
- **API Performance:** Average backend response time under `300ms` (excluding external LLM calls).
- **Code Quality:** 100% TypeScript coverage with zero critical lint or build errors.
- **UI/UX Performance:** Generated portfolios achieve a Lighthouse Performance & Accessibility score of `90+`.
- **Test Coverage:** Core routes, AI services, and UI flows verified via the `tests/` suite.

---

## 👨‍🏫 Instructor
- **Supervisor / Instructor:** Omar Mosleh

---

## 📂 Project Files
```text
PortfolioGenie/
├── public/                   # Static assets
├── routes/                   # Backend Express API routes
├── services/                 # Backend business logic & Groq AI / GitHub services
├── src/                      # React + TypeScript frontend source code
├── tests/                    # Project test suites
├── .env.example              # Environment variables template
├── .gitignore                # Git ignored files
├── PROJECT_FILES_AR.md       # Arabic project documentation
├── PROJECT_FILES_EN.md       # English project documentation
├── README.md                 # Project overview and documentation
├── aiApi.ts                  # Frontend-to-AI API integration layer
├── index.html                # Application entry HTML
├── package.json              # Dependencies and scripts
├── package-lock.json         # Dependency lockfile
├── vercel.json               # Vercel deployment configuration
└── vite.config.js            # Vite bundler configuration