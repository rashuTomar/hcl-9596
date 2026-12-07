# HRMS frontend

React + Vite workspace for the employee, attendance, and payroll services.

## Run locally

1. Start MySQL and configure the database credentials for the services.
2. Start the Eureka server, attendance service, payroll service, and API gateway. The gateway should be available at `http://localhost:8080`.
3. From this directory, run `npm install` once and then `npm run dev`.
4. Open `http://localhost:5173`.

Vite proxies `/v1/*` and `/api/*` requests through the gateway to avoid cross-origin browser requests. Attendance records are created by the attendance service; payroll reads the selected employee's monthly attendance through its service client and stores the calculated payroll record.

The current backend does not expose an employee-list endpoint, so employee profiles are opened by employee ID. Employee creation, attendance capture, salary structure setup, and payroll history use the existing service APIs.
