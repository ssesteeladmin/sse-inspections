# SSE Equipment Inspection System

Digital inspection forms for telehandlers and other equipment at Southern Services & Equipment Inc.

## Features

- **Equipment Management**: Add and manage telehandlers, forklifts, and other equipment
- **Daily/Weekly/Monthly Inspections**: Complete digital checklists based on SSE inspection forms
- **Inspection History**: View past inspections with filtering by date, equipment, and type
- **Due Inspection Tracking**: See which equipment needs inspection

## Project Structure

```
sse-inspections/
├── backend/           # FastAPI Python backend
│   ├── app/
│   │   ├── api/      # API routes
│   │   └── models/   # Database & Pydantic models
│   ├── main.py       # FastAPI app entry point
│   └── requirements.txt
└── frontend/          # React Vite frontend
    ├── src/
    │   ├── components/
    │   └── App.jsx
    └── package.json
```

## Local Development

### Backend Setup

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at http://localhost:8000
API docs at http://localhost:8000/docs

### Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173

## Railway Deployment

### Option 1: Single Service (Backend Only)

1. Create new Railway project
2. Connect GitHub repo
3. Set root directory to `/backend`
4. Add PostgreSQL database
5. Railway auto-detects Python and deploys

### Option 2: Frontend + Backend

Deploy backend as above, then:
1. Build frontend: `npm run build`
2. Add `dist/` folder to backend's `static/` directory
3. Or deploy frontend to Vercel/Netlify with VITE_API_URL env var

## Environment Variables

**Backend:**
- `DATABASE_URL`: PostgreSQL connection string (Railway provides this)

**Frontend:**
- `VITE_API_URL`: Backend API URL (e.g., https://your-app.up.railway.app)

## API Endpoints

### Equipment
- `GET /api/equipment` - List all equipment
- `POST /api/equipment` - Add new equipment
- `GET /api/equipment/{id}` - Get equipment details
- `PUT /api/equipment/{id}` - Update equipment
- `DELETE /api/equipment/{id}` - Deactivate equipment

### Inspections
- `GET /api/inspections` - List inspections (with filters)
- `POST /api/inspections` - Create new inspection
- `GET /api/inspections/{id}` - Get inspection details
- `DELETE /api/inspections/{id}` - Delete inspection
- `GET /api/inspections/due` - Get equipment needing inspection
