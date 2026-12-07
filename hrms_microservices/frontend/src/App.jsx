import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: "grid" },
  { id: "employees", label: "Employees", icon: "users" },
  { id: "attendance", label: "Attendance", icon: "clock" },
  { id: "payroll", label: "Payroll", icon: "wallet" },
];

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18M16 15h.01M7 5V3h12v2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    alert: <><path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4M12 17h.01" /></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function todayDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function currency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function employeeInitials(employee) {
  return (employee?.empName || "HR").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function Field({ label, hint, children }) {
  return <label className="field"><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}</label>;
}

function Notice({ notice, onDismiss }) {
  if (!notice) return null;
  return <div className={`notice notice-${notice.type}`} role="status">
    <Icon name={notice.type === "error" ? "alert" : "check"} size={17} />
    <span>{notice.message}</span>
    <button className="notice-close" aria-label="Dismiss notification" onClick={onDismiss}>×</button>
  </div>;
}

function StatCard({ icon, label, value, detail, tone = "blue" }) {
  return <article className="stat-card">
    <div className={`stat-icon ${tone}`}><Icon name={icon} /></div>
    <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
  </article>;
}

function App() {
  const now = new Date();
  const [page, setPage] = useState("overview");
  const [employeeId, setEmployeeId] = useState("");
  const [employeeInput, setEmployeeInput] = useState("");
  const [employee, setEmployee] = useState(null);
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [attendance, setAttendance] = useState(null);
  const [salary, setSalary] = useState(null);
  const [payrollHistory, setPayrollHistory] = useState([]);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attendanceForm, setAttendanceForm] = useState({ date: todayDate(), inTime: "09:00", outTime: "18:00" });
  const [employeeForm, setEmployeeForm] = useState({ empId: "", empName: "", email: "", password: "", designation: "", stack: "" });
  const [salaryForm, setSalaryForm] = useState({ basicSalary: "", hra: "", otherAllowance: "", pf: "", esi: "" });
  const [workingDays, setWorkingDays] = useState(22);

  const updateEmployee = useCallback(async (id, showNotice = true) => {
    const normalizedId = id.trim();
    if (!normalizedId) {
      if (showNotice) setNotice({ type: "error", message: "Enter an employee ID to open their workspace." });
      return;
    }

    setLoading(true);
    setNotice(null);
    try {
      const profile = await api.getEmployee(normalizedId);
      setEmployee({
        empId: profile.empId,
        empName: profile.empName,
        email: profile.email,
        designation: profile.designation,
        stack: profile.stack,
      });
      setEmployeeId(String(profile.empId));
      setEmployeeInput(String(profile.empId));
      const results = await Promise.allSettled([
        api.getMonthlyAttendance(profile.empId, month, year),
        api.getSalaryStructure(profile.empId),
        api.getPayrollHistory(profile.empId),
      ]);
      setAttendance(results[0].status === "fulfilled" ? results[0].value : null);
      setSalary(results[1].status === "fulfilled" ? results[1].value : null);
      setPayrollHistory(results[2].status === "fulfilled" && Array.isArray(results[2].value) ? results[2].value : []);
      if (results[1].status === "fulfilled") {
        const structure = results[1].value;
        setSalaryForm({
          basicSalary: structure.basicSalary ?? "",
          hra: structure.hra ?? "",
          otherAllowance: structure.otherAllowance ?? "",
          pf: structure.pf ?? "",
          esi: structure.esi ?? "",
        });
      } else {
        setSalaryForm({ basicSalary: "", hra: "", otherAllowance: "", pf: "", esi: "" });
      }
      if (showNotice) setNotice({ type: "success", message: `Workspace loaded for ${profile.empName}.` });
    } catch (error) {
      setEmployee(null);
      setAttendance(null);
      setSalary(null);
      setPayrollHistory([]);
      if (showNotice) setNotice({ type: "error", message: error.message || "Could not load this employee." });
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    if (employeeId) updateEmployee(employeeId, false);
  }, [month, year]); // Refresh the selected month without adding a separate reload flow.

  const activePage = NAV_ITEMS.find((item) => item.id === page);
  const presentDays = attendance?.presentDays ?? 0;
  const attendancePercent = attendance?.presentDays && workingDays
    ? Math.min(100, Math.round((attendance.presentDays / workingDays) * 100))
    : 0;
  const recentPayroll = useMemo(() => [...payrollHistory].sort((a, b) => b.year - a.year || b.month - a.month).slice(0, 5), [payrollHistory]);

  async function submitEmployee(event) {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const result = await api.createEmployee({
        ...employeeForm,
        empId: Number(employeeForm.empId),
      });
      setEmployeeForm({ empId: "", empName: "", email: "", password: "", designation: "", stack: "" });
      await updateEmployee(employeeForm.empId, false);
      setPage("employees");
      setNotice({ type: "success", message: typeof result === "string" ? result : "Employee created successfully." });
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Employee could not be created." });
    } finally {
      setSaving(false);
    }
  }

  async function submitAttendance(event) {
    event.preventDefault();
    if (!employee) {
      setNotice({ type: "error", message: "Load an employee before recording attendance." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const result = await api.markAttendance({
        employee: { empId: Number(employee.empId) },
        attendancedate: attendanceForm.date,
        inTime: attendanceForm.inTime ? `${attendanceForm.date}T${attendanceForm.inTime}:00` : null,
        outTime: attendanceForm.outTime ? `${attendanceForm.date}T${attendanceForm.outTime}:00` : null,
      });
      setNotice({ type: "success", message: typeof result === "string" ? result : "Attendance saved to the database." });
      const updated = await api.getMonthlyAttendance(employee.empId, month, year);
      setAttendance(updated);
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Attendance could not be saved." });
    } finally {
      setSaving(false);
    }
  }

  async function submitSalary(event) {
    event.preventDefault();
    if (!employee) {
      setNotice({ type: "error", message: "Load an employee before setting up payroll." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const structure = await api.createSalaryStructure({
        employeeId: Number(employee.empId),
        basicSalary: Number(salaryForm.basicSalary),
        hra: Number(salaryForm.hra || 0),
        otherAllowance: Number(salaryForm.otherAllowance || 0),
        pf: Number(salaryForm.pf || 0),
        esi: Number(salaryForm.esi || 0),
      });
      setSalary(structure);
      setNotice({ type: "success", message: "Salary structure saved to payroll." });
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Salary structure could not be saved." });
    } finally {
      setSaving(false);
    }
  }

  async function calculatePayroll() {
    if (!employee) {
      setNotice({ type: "error", message: "Load an employee before calculating payroll." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const result = await api.calculatePayroll(employee.empId, month, year, Number(workingDays));
      setPayrollHistory((records) => [result, ...records.filter((record) => record.id !== result.id)]);
      setNotice({ type: "success", message: `Payroll calculated and saved for ${monthNames[month - 1]} ${year}.` });
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Payroll could not be calculated." });
    } finally {
      setSaving(false);
    }
  }

  function changePage(nextPage) {
    setPage(nextPage);
    setNotice(null);
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#" onClick={(event) => { event.preventDefault(); changePage("overview"); }}>
        <span className="brand-mark"><span /><span /><span /><span /></span>
        <span className="brand-name">orbit<span>hr</span></span>
      </a>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => <button key={item.id} className={`nav-link ${page === item.id ? "active" : ""}`} onClick={() => changePage(item.id)}>
          <Icon name={item.icon} size={19} /><span>{item.label}</span>{page === item.id && <Icon name="chevron" size={16} />}
        </button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <div className="tip-icon"><Icon name="spark" size={17} /></div>
          <strong>One connected team</strong>
          <p>Attendance flows straight into payroll.</p>
        </div>
        <div className="profile-mini">
          <div className="avatar avatar-dark">HR</div>
          <div><strong>People team</strong><span>HR workspace</span></div>
          <span className="online-dot" aria-label="Online" />
        </div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={15} /><strong>{activePage?.label}</strong></div>
        <div className="topbar-right">
          <span className="service-status">API gateway · localhost:8080</span>
          <div className="top-avatar">HR</div>
        </div>
      </header>

      <div className="content">
        <section className="welcome-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> PEOPLE OPERATIONS</div>
            <h1>{page === "overview" ? "Good morning" : activePage?.label}<span className="title-period">.</span></h1>
            <p className="page-description">{page === "overview" ? "A clear view of your people, attendance, and payroll." : page === "employees" ? "Create an employee profile or open an existing workspace." : page === "attendance" ? "Record attendance and keep monthly totals up to date." : "Manage salary structures and calculate monthly payroll."}</p>
          </div>
          <div className="period-control">
            <Icon name="calendar" size={17} />
            <select aria-label="Payroll month" value={month} onChange={(event) => setMonth(Number(event.target.value))}>
              {monthNames.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
            </select>
            <select aria-label="Payroll year" value={year} onChange={(event) => setYear(Number(event.target.value))}>
              {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </div>
        </section>

        <Notice notice={notice} onDismiss={() => setNotice(null)} />

        <section className="employee-context panel">
          <div className="context-identity">
            {employee ? <div className="avatar avatar-color">{employeeInitials(employee)}</div> : <div className="context-placeholder"><Icon name="users" /></div>}
            <div>
              <span className="context-overline">{employee ? "CURRENT EMPLOYEE" : "EMPLOYEE WORKSPACE"}</span>
              <strong>{employee?.empName || "Choose an employee"}</strong>
              <span className="context-detail">{employee ? `${employee.designation || "Team member"}${employee.stack ? ` · ${employee.stack}` : ""}` : "Enter an employee ID to view records"}</span>
            </div>
          </div>
          <form className="employee-search" onSubmit={(event) => { event.preventDefault(); updateEmployee(employeeInput); }}>
            <label htmlFor="employee-search-input">EMPLOYEE ID</label>
            <div className="search-control">
              <Icon name="search" size={17} />
              <input id="employee-search-input" value={employeeInput} onChange={(event) => setEmployeeInput(event.target.value)} placeholder="e.g. 1001" inputMode="numeric" />
              <button type="submit" disabled={loading}>{loading ? "Loading…" : "Open"}<Icon name="arrow" size={15} /></button>
            </div>
          </form>
        </section>

        {page === "overview" && <Overview
          employee={employee}
          attendance={attendance}
          attendancePercent={attendancePercent}
          payrollHistory={recentPayroll}
          month={month}
          year={year}
          loading={loading}
          onPage={changePage}
          onCalculate={calculatePayroll}
          saving={saving}
          salary={salary}
        />}
        {page === "employees" && <Employees
          employeeForm={employeeForm}
          setEmployeeForm={setEmployeeForm}
          onSubmit={submitEmployee}
          saving={saving}
          employee={employee}
        />}
        {page === "attendance" && <Attendance
          employee={employee}
          attendance={attendance}
          attendanceForm={attendanceForm}
          setAttendanceForm={setAttendanceForm}
          onSubmit={submitAttendance}
          saving={saving}
          month={month}
          year={year}
          attendancePercent={attendancePercent}
        />}
        {page === "payroll" && <Payroll
          employee={employee}
          salary={salary}
          salaryForm={salaryForm}
          setSalaryForm={setSalaryForm}
          onSave={submitSalary}
          onCalculate={calculatePayroll}
          saving={saving}
          workingDays={workingDays}
          setWorkingDays={setWorkingDays}
          attendance={attendance}
          history={payrollHistory}
          month={month}
          year={year}
        />}
      </div>
      <footer className="footer"><span>Orbit HR</span><span>Employee · attendance · payroll</span><span className="footer-status">Routed through the API gateway</span></footer>
    </main>
  </div>;
}

function SectionHeading({ eyebrow, title, action }) {
  return <div className="section-heading"><div><span className="section-eyebrow">{eyebrow}</span><h2>{title}</h2></div>{action}</div>;
}

function EmptyState({ title, body, action, onAction }) {
  return <div className="empty-state"><div className="empty-icon"><Icon name="users" size={21} /></div><strong>{title}</strong><p>{body}</p>{action && <button className="text-button" onClick={onAction}>{action}<Icon name="arrow" size={15} /></button>}</div>;
}

function Overview({ employee, attendance, attendancePercent, payrollHistory, month, year, loading, onPage, onCalculate, saving, salary }) {
  const hasEmployee = Boolean(employee);
  return <>
    <section className="stats-grid">
      <StatCard icon="users" label="Employee profile" value={hasEmployee ? employee.empId : "—"} detail={hasEmployee ? employee.empName : "Open an employee to begin"} tone="blue" />
      <StatCard icon="clock" label="Days present" value={hasEmployee ? attendance?.presentDays ?? "—" : "—"} detail={hasEmployee ? `${monthNames[month - 1]} ${year}` : "Updates from attendance"} tone="mint" />
      <StatCard icon="wallet" label="Latest net pay" value={hasEmployee ? currency(payrollHistory[0]?.netSalary) : "—"} detail={payrollHistory[0] ? `${monthNames[payrollHistory[0].month - 1]} ${payrollHistory[0].year}` : "No payroll calculated yet"} tone="lilac" />
    </section>

    <section className="overview-grid">
      <article className="panel attendance-overview">
        <SectionHeading eyebrow="ATTENDANCE SNAPSHOT" title={`${monthNames[month - 1]} attendance`} action={<button className="text-button" onClick={() => onPage("attendance")}>View attendance<Icon name="arrow" size={15} /></button>} />
        {!hasEmployee ? <EmptyState title="Your attendance view is ready" body="Open an employee above to see their monthly attendance and record a new day." action="Go to employees" onAction={() => onPage("employees")} /> :
          <div className="attendance-snapshot">
            <div className="attendance-number"><strong>{loading ? "…" : attendance?.presentDays ?? "—"}</strong><span>days present</span></div>
            <div className="progress-wrap"><div className="progress-meta"><span>Attendance progress</span><strong>{attendancePercent}%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: `${attendancePercent}%` }} /></div><span className="progress-caption">Based on the selected month</span></div>
            <div className="snapshot-foot"><span><span className="legend-dot" /> Present days from attendance service</span><button className="icon-action" aria-label="Record attendance" onClick={() => onPage("attendance")}><Icon name="arrow" /></button></div>
          </div>}
      </article>
      <article className="panel quick-action-card">
        <div className="quick-top"><div className="quick-icon"><Icon name="spark" size={20} /></div><span className="quick-tag">QUICK ACTION</span></div>
        <h3>Close the month, confidently.</h3>
        <p>Calculate take-home pay using saved attendance and the employee’s salary structure.</p>
        <button className="button button-dark" onClick={onCalculate} disabled={!hasEmployee || !salary || saving}>{saving ? "Working…" : "Calculate payroll"}<Icon name="arrow" size={16} /></button>
        {!hasEmployee && <small className="action-hint">Open an employee to get started</small>}
        {hasEmployee && !salary && <small className="action-hint">Set up a salary structure first</small>}
      </article>
    </section>

    <section className="panel recent-panel">
      <SectionHeading eyebrow="PAYROLL HISTORY" title="Recent payroll" action={<button className="text-button" onClick={() => onPage("payroll")}>All payroll<Icon name="arrow" size={15} /></button>} />
      {!payrollHistory.length ? <EmptyState title="Nothing here just yet" body="Once payroll is calculated, saved pay records will show up here." action={hasEmployee ? "Set up payroll" : "Open an employee"} onAction={() => onPage(hasEmployee ? "payroll" : "employees")} /> :
        <PayrollTable rows={payrollHistory} />}
    </section>
  </>;
}

function Employees({ employeeForm, setEmployeeForm, onSubmit, saving, employee }) {
  const fields = [
    ["empId", "Employee ID", "number", "e.g. 1001"],
    ["empName", "Full name", "text", "e.g. Aanya Sharma"],
    ["email", "Work email", "email", "name@company.com"],
    ["designation", "Designation", "text", "e.g. Product designer"],
    ["stack", "Department / team", "text", "e.g. People operations"],
    ["password", "Temporary password", "password", "Set an initial password"],
  ];
  return <div className="two-column-layout">
    <section className="panel form-panel">
      <SectionHeading eyebrow="PEOPLE DIRECTORY" title="Create employee" />
      <p className="panel-intro">Create a profile in the employee service. Use a unique employee ID.</p>
      <form className="form-grid" onSubmit={onSubmit}>
        {fields.map(([name, label, type, placeholder]) => <Field key={name} label={label}>
          <input required value={employeeForm[name]} onChange={(event) => setEmployeeForm((form) => ({ ...form, [name]: event.target.value }))} type={type} placeholder={placeholder} min={type === "number" ? "1" : undefined} />
        </Field>)}
        <div className="form-actions"><span>Saved to the employee database</span><button className="button button-dark" disabled={saving}>{saving ? "Saving…" : "Create employee"}<Icon name="arrow" size={16} /></button></div>
      </form>
    </section>
    <section className="panel side-info-panel">
      <div className="side-info-icon"><Icon name="users" size={21} /></div>
      <span className="section-eyebrow">EMPLOYEE RECORD</span>
      <h3>{employee ? employee.empName : "Open a profile"}</h3>
      <p>{employee ? "This profile is connected to attendance and payroll records." : "Search by employee ID above to review a profile and its linked service records."}</p>
      {employee && <div className="detail-list">
        <div><span>Employee ID</span><strong>{employee.empId}</strong></div>
        <div><span>Email</span><strong>{employee.email || "—"}</strong></div>
        <div><span>Designation</span><strong>{employee.designation || "—"}</strong></div>
        <div><span>Team</span><strong>{employee.stack || "—"}</strong></div>
      </div>}
      <div className="service-link"><span className={employee ? "status-dot" : "status-dot status-dot-muted"} /><span>Employee service</span><span className="service-state">{employee ? "Profile loaded" : "Via gateway"}</span></div>
    </section>
  </div>;
}

function Attendance({ employee, attendance, attendanceForm, setAttendanceForm, onSubmit, saving, month, year, attendancePercent }) {
  return <>
    <section className="stats-grid attendance-stats">
      <StatCard icon="clock" label="Days present" value={employee ? attendance?.presentDays ?? "—" : "—"} detail={`${monthNames[month - 1]} ${year}`} tone="mint" />
      <StatCard icon="calendar" label="Selected period" value={`${monthNames[month - 1].slice(0, 3)} ${year}`} detail="Monthly attendance report" tone="blue" />
      <StatCard icon="check" label="Attendance rate" value={employee ? `${attendancePercent}%` : "—"} detail="Present days / 22 working days" tone="lilac" />
    </section>
    <div className="two-column-layout attendance-layout">
      <section className="panel form-panel">
        <SectionHeading eyebrow="DAILY ATTENDANCE" title="Record a workday" />
        <p className="panel-intro">{employee ? `Record a workday for ${employee.empName}.` : "Load an employee above before submitting attendance."}</p>
        <form className="form-grid" onSubmit={onSubmit}>
          <Field label="Attendance date"><input type="date" required value={attendanceForm.date} onChange={(event) => setAttendanceForm((form) => ({ ...form, date: event.target.value }))} /></Field>
          <div className="form-row">
            <Field label="Check-in time"><input type="time" value={attendanceForm.inTime} onChange={(event) => setAttendanceForm((form) => ({ ...form, inTime: event.target.value }))} /></Field>
            <Field label="Check-out time"><input type="time" value={attendanceForm.outTime} onChange={(event) => setAttendanceForm((form) => ({ ...form, outTime: event.target.value }))} /></Field>
          </div>
          <div className="form-actions"><span>Writes to attendance database</span><button className="button button-dark" disabled={!employee || saving}>{saving ? "Saving…" : "Save attendance"}<Icon name="arrow" size={16} /></button></div>
        </form>
      </section>
      <section className="panel month-card">
        <div className="month-card-head"><div className="month-card-icon"><Icon name="calendar" /></div><span className="service-pill"><span className="status-dot" /> LIVE</span></div>
        <span className="section-eyebrow">MONTHLY SUMMARY</span>
        <h3>{monthNames[month - 1]} <span>{year}</span></h3>
        {employee ? <>
          <div className="month-total"><strong>{attendance?.presentDays ?? "—"}</strong><span>unique days present</span></div>
          <div className="progress-track large"><div className="progress-fill" style={{ width: `${attendancePercent}%` }} /></div>
          <p className="summary-note">Counted from attendance entries for {employee.empName}.</p>
        </> : <p className="summary-note">Load an employee ID to view saved monthly attendance.</p>}
      </section>
    </div>
  </>;
}

function Payroll({ employee, salary, salaryForm, setSalaryForm, onSave, onCalculate, saving, workingDays, setWorkingDays, attendance, history, month, year }) {
  const salaryFields = [
    ["basicSalary", "Basic salary", true],
    ["hra", "House rent allowance", false],
    ["otherAllowance", "Other allowance", false],
    ["pf", "Provident fund (PF)", false],
    ["esi", "ESI contribution", false],
  ];
  return <>
    <section className="stats-grid payroll-stats">
      <StatCard icon="wallet" label="Basic salary" value={salary ? currency(salary.basicSalary) : "—"} detail={salary ? "Monthly structure" : "No salary structure yet"} tone="blue" />
      <StatCard icon="clock" label="Days present" value={employee ? attendance?.presentDays ?? "—" : "—"} detail={`${monthNames[month - 1]} ${year}`} tone="mint" />
      <StatCard icon="spark" label="Payroll records" value={history.length} detail="Saved pay history" tone="lilac" />
    </section>
    <div className="payroll-layout">
      <section className="panel form-panel">
          <SectionHeading eyebrow="SALARY STRUCTURE" title={salary ? "Saved salary structure" : "Set up salary"} />
          <p className="panel-intro">{salary ? "This service currently supports creating a salary structure, not editing an existing one." : "Add the monthly components used to calculate take-home pay."}</p>
        <form className="form-grid" onSubmit={onSave}>
          <div className="form-row">
            {salaryFields.slice(0, 2).map(([name, label, required]) => <Field key={name} label={label}><input type="number" min="0" step="0.01" required={required} disabled={Boolean(salary)} value={salaryForm[name]} onChange={(event) => setSalaryForm((form) => ({ ...form, [name]: event.target.value }))} placeholder="0.00" /></Field>)}
          </div>
          <div className="form-row">
            {salaryFields.slice(2).map(([name, label]) => <Field key={name} label={label}><input type="number" min="0" step="0.01" disabled={Boolean(salary)} value={salaryForm[name]} onChange={(event) => setSalaryForm((form) => ({ ...form, [name]: event.target.value }))} placeholder="0.00" /></Field>)}
          </div>
          <div className="form-actions"><span>{salary ? "This structure is already saved" : "Saved by payroll service"}</span><button className="button button-outline" disabled={!employee || Boolean(salary) || saving}><Icon name="check" size={16} />{salary ? "Structure saved" : saving ? "Saving…" : "Save structure"}</button></div>
        </form>
      </section>
      <section className="panel calculate-panel">
        <div className="calculate-mark"><Icon name="spark" size={21} /></div>
        <span className="section-eyebrow">MONTH-END RUN</span>
        <h3>Calculate payroll</h3>
        <p>Payroll reads attendance for the selected period, then saves a pay record.</p>
        <Field label="Working days in month"><input type="number" min="1" max="31" value={workingDays} onChange={(event) => setWorkingDays(Number(event.target.value))} /></Field>
          <div className="calc-preview"><span>Attendance days</span><strong>{employee ? attendance?.presentDays ?? "—" : "—"}</strong></div>
        <div className="calc-preview"><span>Period</span><strong>{monthNames[month - 1]} {year}</strong></div>
        <button className="button button-dark calculate-button" onClick={onCalculate} disabled={!employee || !salary || saving || Number(workingDays) < 1}>{saving ? "Calculating…" : "Calculate & save payroll"}<Icon name="arrow" size={16} /></button>
        {!salary && <small className="action-hint">Save a salary structure before calculating.</small>}
      </section>
    </div>
    <section className="panel recent-panel payroll-history-panel">
      <SectionHeading eyebrow="SAVED RECORDS" title="Payroll history" />
      {history.length ? <PayrollTable rows={history} /> : <EmptyState title="No saved payroll yet" body="Calculate payroll to create this employee’s first record." />}
    </section>
  </>;
}

function PayrollTable({ rows }) {
  return <div className="table-scroll"><table className="data-table">
    <thead><tr><th>PAY PERIOD</th><th>PRESENT</th><th>GROSS PAY</th><th>ABSENCE DEDUCTION</th><th>NET PAY</th><th>STATUS</th></tr></thead>
    <tbody>{rows.map((row) => <tr key={row.id ?? `${row.employeeId}-${row.year}-${row.month}`}>
      <td><strong>{monthNames[(row.month || 1) - 1]} {row.year}</strong><span className="table-subtext">{row.calculatedAt ? new Date(row.calculatedAt).toLocaleDateString() : "Payroll record"}</span></td>
      <td>{row.presentDays ?? "—"} <span className="muted-cell">/ {row.totalWorkingDays ?? "—"} days</span></td>
      <td>{currency(row.grossSalary)}</td>
      <td>{currency(row.absentDeduction)}</td>
      <td><strong>{currency(row.netSalary)}</strong></td>
      <td><span className="paid-pill"><span /> Calculated</span></td>
    </tr>)}</tbody>
  </table></div>;
}

export default App;
