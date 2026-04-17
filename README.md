# Employee Skill Search

A full-stack app to search employees by skills, projects, and keywords.

- **Frontend:** React (Vite)
- **Backend:** FastAPI (Python)
- **Database:** Supabase (table: `EmpSkillSet`)

## Project Structure

```
Hackathon/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env                 # SUPABASE_URL, SUPABASE_KEY
│   ├── db/supabase_client.py
│   └── services/search.py
└── frontend/
    ├── package.json
    ├── index.html
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── styles.css
        └── components/EmployeeCard.jsx
```

## Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
# copy .env.example to .env and fill in SUPABASE_URL / SUPABASE_KEY
uvicorn main:app --reload --port 8000
```

API available at `http://localhost:8000`.

- `GET /search?query=<keyword>` — returns matching employees scored by:
  - +3 match in `skillSet`
  - +2 match in `project`
  - +1 match in `projDesc`

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`. It calls the backend at `http://localhost:8000` by default (override via `VITE_API_BASE_URL` in `.env`).
