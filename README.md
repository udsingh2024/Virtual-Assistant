# Virtual Assistant (MERN + Gemini)

A voice-controlled personal AI assistant. Users sign up, choose or upload an avatar, name their assistant and then talk to it. Each spoken command goes to the Gemini API, which returns a structured intent, and the app answers out loud or takes an action such as a Google search, a YouTube search or opening a site.

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB) ![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white) ![Gemini](https://img.shields.io/badge/Gemini_API-8E75B2?logo=googlegemini&logoColor=white)

## Features

- **Voice in, voice out:** speech recognition and speech synthesis with the Web Speech API
- **Gemini intent detection:** the prompt makes Gemini return JSON with an intent type (general question, Google search, YouTube search or play, time, date, weather, open Instagram, Facebook or calculator) and a short spoken reply
- **Custom assistant:** pick a preset avatar or upload your own (Multer + Cloudinary) and give the assistant a name
- **Auth:** sign up and sign in with JWT stored in an HTTP-only cookie, passwords hashed with bcrypt
- **History:** each user's commands are saved in MongoDB
- **Browser automation:** experimental Puppeteer endpoints to open, play and close YouTube

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Context API |
| Backend | Node.js, Express, JWT, bcrypt, cookie-parser, Multer |
| Database | MongoDB with Mongoose |
| Services | Google Gemini API, Cloudinary, Puppeteer |

## How it works

```
Browser mic ──► React (Web Speech API) ──► POST /api/assistant/asktoassistant
                                                │
                                                ▼
                                   Express ──► Gemini API (returns JSON intent)
                                                │
                       spoken reply + action ◄──┘   (history saved in MongoDB)
```

## API

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | | Create account |
| POST | /api/auth/signin | | Sign in, sets JWT cookie |
| GET | /api/auth/logout | | Clear cookie |
| GET | /api/user/current | ✓ | Current user and assistant settings |
| POST | /api/user/update | ✓ | Update assistant name and image |
| POST | /api/assistant/asktoassistant | ✓ | Send a command to the assistant |

## Run locally

```bash
git clone https://github.com/udsingh2024/Virtual-Assistant.git
cd Virtual-Assistant

# backend
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev            # http://localhost:5000

# frontend (new terminal)
cd ../frontend
npm install
npm run dev            # http://localhost:5173
```

## Environment variables (backend/.env)

| Name | Description |
|---|---|
| PORT | API port, default 5000 |
| MONGODB_URL | MongoDB connection string |
| JWT_SECRET | Secret for signing JWTs |
| Gemini_API_URL | Gemini generateContent URL including your API key |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | Cloudinary credentials for avatar uploads |

## What I learned

- Prompting an LLM to return strict JSON so its output can drive app logic
- Cookie-based JWT auth between two origins (CORS with credentials)
- Handling file uploads end to end with Multer and Cloudinary

## Author

**Uday Singh** · [Portfolio](https://ud-portfolio-sigma.vercel.app) · [LinkedIn](https://www.linkedin.com/in/uday-singh-dev/) · [GitHub](https://github.com/udsingh2024)
