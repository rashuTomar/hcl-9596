# React frontend

Start the Spring Boot backend on port `8080`, then run:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. The development server proxies `/api` requests
to the backend, so the form can call `POST /api/pingtest` without extra CORS setup.
