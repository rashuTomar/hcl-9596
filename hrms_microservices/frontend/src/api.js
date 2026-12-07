async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const body = await response.text();

  if (!response.ok) {
    throw new Error(body || `Request failed (${response.status})`);
  }

  if (!body) return null;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

const json = (body) => ({ method: "POST", body: JSON.stringify(body) });

export const api = {
  getEmployee: (id) => request(`/v1/user/api/findbyid/${encodeURIComponent(id)}`),
  createEmployee: (employee) => request("/v1/user/api/addemp", json(employee)),
  getMonthlyAttendance: (id, month, year) =>
    request(`/v1/user/api/attendance/employee/${encodeURIComponent(id)}/monthly?month=${month}&year=${year}`),
  markAttendance: (attendance) =>
    request("/v1/user/api/attendance/markattendance", json(attendance)),
  getSalaryStructure: (id) =>
    request(`/api/payroll/structure/${encodeURIComponent(id)}`),
  createSalaryStructure: (structure) =>
    request("/api/payroll/structure", json(structure)),
  calculatePayroll: (id, month, year, totalWorkingDays) =>
    request(`/api/payroll/calculate-from-attendance?empId=${encodeURIComponent(id)}&month=${month}&year=${year}&totalWorkingDays=${totalWorkingDays}`, { method: "POST" }),
  getPayrollHistory: (id) =>
    request(`/api/payroll/history/${encodeURIComponent(id)}`),
};
