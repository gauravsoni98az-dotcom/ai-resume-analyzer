# 🤖 ResumeAI — AI-Powered ATS Resume Analyzer

A production-ready full-stack web application that analyzes resumes against job descriptions using Google Gemini AI, providing detailed ATS scores, skill matching, and personalized interview tips.

## ✨ Features

- **Authentication** — Register/Login with JWT, protected routes
- **Resume Upload** — PDF & DOCX support, text extraction, skill parsing
- **ATS Score** — Overall + breakdown by Skills, Experience, Education, Keywords (out of 100)
- **AI Analysis** — Powered by Google Gemini: strengths, weaknesses, missing skills, suggestions
- **Interview Prep** — Tailored interview tips based on the job description
- **Dashboard** — Stats overview, recent analyses, quick actions
- **History** — View, manage, and download all past analyses
- **Download Reports** — Export analysis as a formatted text report

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| AI | Google Gemini Pro API |
| Auth | JWT + bcryptjs |
| File Parse | pdf-parse, mammoth |

## 📁 Project Structure

```
ai-resume-analyzer/
├── client/                    # React frontend
│   └── src/
│       ├── components/
│       │   └── common/        # Layout, ScoreRing, ScoreBar, Spinner
│       ├── context/           # AuthContext
│       ├── pages/             # All page components
│       ├── services/          # Axios API calls
│       └── App.jsx            # Routes
│
├── server/                    # Express backend
│   ├── controllers/           # auth, resume, analysis
│   ├── middleware/            # auth, upload, error
│   ├── models/                # User, Resume, Analysis
│   ├── routes/                # auth, resume, analysis
│   ├── utils/                 # JWT, text extractor, Gemini
│   └── index.js               # Entry point
│
├── package.json               # Root — runs both with concurrently
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Google Gemini API Key → [Get one free](https://makersuite.google.com/app/apikey)

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/ai-resume-analyzer.git
cd ai-resume-analyzer
npm install
npm run install:all
```

### 2. Configure Environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-resume-analyzer
JWT_SECRET=your_super_secret_key_here
GEMINI_API_KEY=your_gemini_api_key_here
CLIENT_URL=http://localhost:5173
```

### 3. Run in Development

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

### 4. Production Build

```bash
npm run build:client
npm start
```

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Resume
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/upload` | Upload PDF/DOCX |
| GET | `/api/resume` | List all resumes |
| GET | `/api/resume/:id` | Get single resume |
| DELETE | `/api/resume/:id` | Delete resume |

### Analysis
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analysis` | Run new analysis |
| GET | `/api/analysis` | List all analyses |
| GET | `/api/analysis/stats` | Dashboard stats |
| GET | `/api/analysis/:id` | Get analysis details |
| DELETE | `/api/analysis/:id` | Delete analysis |

## 📊 MongoDB Schemas

### User
```js
{ name, email, password (hashed), resumeCount, analysisCount }
```

### Resume
```js
{ user, fileName, originalName, fileType, fileSize, extractedText, parsedData: { skills[], email, phone }, analyses[] }
```

### Analysis
```js
{ user, resume, jobDescription, jobTitle, atsScore: { overall, skillsMatch, experienceMatch, educationMatch, keywordsMatch }, aiAnalysis: { summary, strengths[], weaknesses[], missingSkills[], improvementSuggestions[], interviewTips[] }, matchedKeywords[], missingKeywords[], status }
```

## 🔒 Security

- Passwords hashed with bcrypt (salt rounds: 12)
- JWT authentication on all protected routes
- Helmet.js for HTTP security headers
- Rate limiting: 100 req/15min per IP
- File type validation (PDF/DOCX only)
- File size limit: 5MB
- Environment variables for all secrets

## 📸 Screenshots

> Dashboard → Upload → Analyze → Results with ATS score breakdown, strengths/weaknesses, keywords, and interview tips

## 👨‍💻 Author

Built as a final-year engineering portfolio project demonstrating full-stack MERN development with AI integration.

---

⭐ Star this repo if it helped you!
