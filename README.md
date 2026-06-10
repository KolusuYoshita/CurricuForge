# CurricuForge – AI-Powered Curriculum Design Platform

Generate complete, industry-aligned academic curricula in seconds using Google Gemini 2.5 Flash.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router v6, React Hook Form, Zod, Recharts
- **Backend:** Node.js, Express, TypeScript, MongoDB (Mongoose), JWT, Zod, PDFKit, docx

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Google Gemini API key

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL=http://localhost:5000/api
npm run dev
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| POST | /api/auth/refresh-token | Refresh JWT |
| POST | /api/auth/forgot-password | Send reset email |
| POST | /api/auth/reset-password | Reset password |
| PUT | /api/auth/change-password | Change password |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |
| POST | /api/curriculum/generate | Generate curriculum (AI) |
| GET | /api/curriculum | List curricula |
| GET | /api/curriculum/:id | Get curriculum |
| PUT | /api/curriculum/:id | Update curriculum |
| DELETE | /api/curriculum/:id | Delete curriculum |
| POST | /api/curriculum/:id/duplicate | Duplicate |
| POST | /api/assessments/generate | Generate assessments |
| GET | /api/assessments | List assessments |
| POST | /api/generate/projects/generate | Generate projects |
| POST | /api/generate/outcomes/generate | Generate outcomes |
| POST | /api/generate/industry/generate | Industry alignment |
| POST | /api/export/pdf | Export PDF |
| POST | /api/export/docx | Export DOCX |
| GET | /api/export | Export history |
| GET | /api/admin/dashboard | Admin stats |
| GET | /api/admin/users | List users |
| PUT | /api/admin/users/:id/role | Update role |
| DELETE | /api/admin/users/:id | Delete user |
| GET | /api/admin/analytics | Analytics |

## Running Tests

```bash
cd backend
npm test
```
