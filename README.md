# AI Code Review Assistant

A MERN-stack application that performs static analysis (ESLint / Pylint) and AI-powered code review (Gemini) on pasted snippets or uploaded source files.

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React (Vite) + Tailwind CSS v3 |
| Backend | Node.js + Express |
| Database | MongoDB Atlas / local MongoDB |
| Auth | JWT + bcrypt |
| Static Analysis | ESLint (JS/TS), Pylint (Python) |
| AI Review | Google Gemini API (`gemini-1.5-flash`) |
| File Upload | Multer |

---

## Project Structure

```
ai-code-review-assistant/
├── client/      # React + Vite frontend
└── server/      # Node.js + Express backend
```

---

## Setup

### Prerequisites
- Node.js >= 18
- Python >= 3.8 + pip (for Pylint)
- MongoDB (Atlas URI or local)
- Google Gemini API key

### 1. Clone & install dependencies

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 2. Configure environment variables

```bash
# server/.env  (copy from server/.env.example)
PORT=5000
MONGO_URI=mongodb://localhost:27017/ai-code-review
JWT_SECRET=your_super_secret_key
GEMINI_API_KEY=your_gemini_api_key

# client/.env  (copy from client/.env.example)
VITE_API_BASE_URL=http://localhost:5000
```

### 3. Install Pylint

```bash
pip install pylint
# or
pip3 install pylint
```

### 4. Run locally

```bash
# Terminal 1 — backend
cd server
npm run dev

# Terminal 2 — frontend
cd client
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000

---

## Deployment

### Backend (Render / Railway)
- Set all env vars in the dashboard
- Add a build step: `pip install pylint` (Python buildpack or Dockerfile)
- Start command: `node server.js`

### Frontend (Vercel)
- Set `VITE_API_BASE_URL` to your deployed backend URL
- Framework preset: Vite

---

## API Reference

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Register user |
| POST | `/api/auth/login` | No | Login, return JWT |
| POST | `/api/review/snippet` | Yes | Submit pasted code |
| POST | `/api/review/file` | Yes | Submit uploaded file |
| GET | `/api/review/history` | Yes | User's past reviews |
| GET | `/api/review/:id` | Yes | Single review result |
| DELETE | `/api/review/:id` | Yes | Delete a review |
