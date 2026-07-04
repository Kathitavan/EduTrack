# EduTrack

EduTrack is a recruiter-ready tuition center management demo built with React and Vite. It showcases a complete frontend-only experience for managing students, attendance, fees, exams, and parent notifications without any backend, database, or API keys.

## Why this project stands out
- Fully functional browser-based demo for portfolio presentation
- No backend or database required
- Local persistence with localStorage for a realistic experience
- Clean, responsive UI designed for desktop and mobile
- Ready for instant deployment on Vercel or Netlify

## Features
- Student management with add, edit, delete, search, and fee-status filtering
- Attendance tracking with present, absent, and late status per date
- Fee management with paid, pending, and overdue states
- Dashboard summaries for student count, pending fees, monthly attendance, and upcoming exams
- Simulated WhatsApp-style notification logs for recruiter-friendly demos
- Responsive layout with a polished admin dashboard experience

## Tech Stack
- React 18
- Vite
- Tailwind CSS
- Framer Motion
- Lucide Icons
- localStorage for persistence

## Project Structure
```bash
edutrack/
├── client/           # React frontend
├── server/           # Original mock/backend scaffolding (not required for demo)
└── README.md
```

## Getting Started
```bash
cd client
npm install
npm run dev
```

Open the local URL shown by Vite and sign in using any email/password. Authentication is simulated for demo purposes.

## Production Build
```bash
cd client
npm run build
```

## Deployment
Deploy the client folder as a static Vite app.

### Vercel
- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variables: none

## Demo Notes
The first launch seeds realistic demo data including students, attendance entries, fee records, exams, and notification history. All updates persist in the browser using localStorage.

No Twilio, MongoDB, Express server, external API, or secret key is required for this demo version.

## License
MIT
