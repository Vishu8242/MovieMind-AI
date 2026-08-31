# MovieMind AI – Netflix-Style AI-Powered Movie Recommendation Platform

**MovieMind AI** is a full-stack, AI-powered streaming and movie recommendation web application built with a modern Netflix-inspired aesthetic. It combines high-speed facial biometric authentication, Gemini 3.7 Flash conversational discovery, emotion/mood-based neural curation, voice search, interactive reviews, community star ratings, and real-time streaming analytics.

---

## 🌟 Key Features

### 1. 🎭 Netflix-Style UI & Experience
- **Cinematic Hero Showcase**: Auto-advancing high-resolution backdrops, 4K Ultra HD and IMAX tags, instant trailer playback, and AI match badges.
- **Top 10 Daily Rankings**: Stylized typographic rank badges (1-10) with hover popovers and instant actions.
- **Smooth Horizontal Carousels**: Left/right sliding movie rails with genre pills, maturity ratings, and AI recommendation rationale tags.
- **Dark Theme Aesthetics**: High-contrast black backgrounds (`#141414`), Netflix crimson accents (`#E50914`), and subtle glassmorphism.

### 2. 🧬 Face Biometric Authentication
- **128-Dimensional Facial Mesh**: Real-time webcam integration with holographic scan grids, facial geometry alignment (yaw/pitch), laser scan line animations, and synthetic audio beeps.
- **Vector Cosine Similarity**: Compares live facial encodings against registered profiles in MongoDB Atlas with confidence scoring.
- **Biometric Enrollment**: 1-click registration to link mathematical face vectors with user accounts.

### 3. 🧠 Gemini 3.7 Flash AI Movie Assistant
- **Conversational Cinema Assistant**: Chat with Gemini to discover films by nuanced criteria, themes, directors, or plot twists.
- **Embedded Interactive Movie Cards**: Interactive trailer playback and "+ Watchlist" controls directly inside chat responses.
- **Speech-to-Text Voice Input**: Integrated microphone audio transcription.

### 4. 🌟 Emotion & Mood-Based Recommender
- 8 psychological moods: *Mind-Bending*, *Adrenaline*, *Happy & Uplifting*, *Romantic*, *Motivated & Driven*, *Relaxed & Chill*, *Cathartic & Emotional*, and *Hyped & Excited*.
- Dynamic mood gradient themes with instant curated playlist generation.

### 5. 🎙️ Voice Search
- Real-time Web Speech API audio transcription with animated frequency waveforms.
- Instant search query filtering across titles, directors, actors, genres, and themes.

### 6. 📊 Analytics & Admin Management Console
- **User Insights**: Watch streak trackers, viewing hours, genre interest radar/bar charts, and rating breakdown via Recharts.
- **Admin Console**: Platform-wide KPIs (Active Viewers, AI Queries Served, Catalog Size), Daily Streaming Area Charts, Genre Distribution Pie Charts, User Management with Face ID verification, and Community Review Moderation.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Recharts, Canvas Confetti, Lucide React
- **Backend**: Express (Node.js/TypeScript), Gemini 3.7 Flash (`@google/genai`), MongoDB Atlas data schemas
- **AI & ML**: Gemini Hybrid Neural Recommendation, 128-D Biometric Vector Cosine Matching
- **DevOps**: Docker, Docker Compose, GitHub Actions CI/CD

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start development server (Port 3000)
npm run dev
```

### Production Build

```bash
# Compile client and server bundle
npm run build

# Launch production server
npm start
```

---

## 🔒 API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/movies` | Fetch full catalog with filters |
| `GET` | `/api/movies/:id` | Get movie details, cast, reviews |
| `GET` | `/api/recommendations` | Get personalized AI recommendations |
| `POST` | `/api/chat` | Chat with Gemini 3.7 Flash AI |
| `POST` | `/api/auth/face-login` | Biometric vector authentication |
| `POST` | `/api/auth/face-register`| Register biometric facial vector |
| `GET/POST` | `/api/watchlist` | Manage user watchlist & status |
| `GET/POST` | `/api/reviews` | Fetch and submit community reviews |
| `GET` | `/api/analytics` | Telemetry KPIs & streaming activity |
