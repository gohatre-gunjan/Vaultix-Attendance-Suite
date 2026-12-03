import React, { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'vaultix_attendance_records'
const USER_KEY = 'vaultix_demo_user'

function readRecords() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') }
  catch { return [] }
}
function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}
function dateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
function timeLabel(value) {
  if (!value) return '—'
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
function prettyDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })
}
function duration(start, end) {
  if (!start || !end) return '—'
  const mins = Math.max(0, Math.round((new Date(end) - new Date(start)) / 60000))
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}

function App() {
  const [page, setPage] = useState(location.hash === '#admin' ? 'admin' : 'app')
  const [user, setUser] = useState(() => localStorage.getItem(USER_KEY) || '')
  const [nameInput, setNameInput] = useState('')
  const [emailInput, setEmailInput] = useState('')
  const [records, setRecords] = useState(readRecords)
  const [filterDate, setFilterDate] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [toast, setToast] = useState('')

  useEffect(() => {
    const onHash = () => setPage(location.hash === '#admin' ? 'admin' : 'app')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  function navigate(next) {
    location.hash = next === 'admin' ? 'admin' : 'app'
    setPage(next)
  }
  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }
  function login(e) {
    e.preventDefault()
    const cleanName = nameInput.trim()
    const cleanEmail = emailInput.trim()
    if (!cleanName || !cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      notify('Enter your name and a valid email address.')
      return
    }
    const display = `${cleanName} (${cleanEmail})`
    localStorage.setItem(USER_KEY, display)
    setUser(display)
    notify('Welcome! You are signed in.')
  }
  function logout() {
    localStorage.removeItem(USER_KEY)
    setUser('')
    notify('You have been signed out.')
  }
  const todayRecord = records.find(r => r.date === dateKey() && r.employee === user)
  function checkIn() {
    if (!user) return
    if (todayRecord?.checkIn) return notify('You have already checked in today.')
    const next = [{ id: crypto.randomUUID(), employee: user, date: dateKey(), checkIn: new Date().toISOString(), checkOut: null }, ...records]
    setRecords(next); saveRecords(next); notify('Check-in recorded successfully.')
  }
  function checkOut() {
    if (!todayRecord?.checkIn) return notify('Please check in first.')
    if (todayRecord.checkOut) return notify('You have already checked out today.')
    const next = records.map(r => r.id === todayRecord.id ? { ...r, checkOut: new Date().toISOString() } : r)
    setRecords(next); saveRecords(next); notify('Check-out recorded successfully.')
  }

  const filtered = useMemo(() => records.filter(r =>
    (!filterDate || r.date === filterDate) &&
    (filterStatus === 'All' || (filterStatus === 'Completed' ? !!r.checkOut : !r.checkOut))
  ), [records, filterDate, filterStatus])

  const stats = useMemo(() => ({
    total: filtered.length,
    completed: filtered.filter(r => r.checkOut).length,
    pending: filtered.filter(r => r.checkIn && !r.checkOut).length,
    employees: new Set(filtered.map(r => r.employee)).size
  }), [filtered])

  return <div className="shell">
    <header className="topbar">
      <a className="brand" href="#app" onClick={() => setPage('app')}>
        <span className="brand-mark">V</span><span>VAULTIX <small>ATTENDANCE</small></span>
      </a>
      <nav>
        <button className={page === 'app' ? 'nav active' : 'nav'} onClick={() => navigate('app')}>Employee App</button>
        <button className={page === 'admin' ? 'nav active' : 'nav'} onClick={() => navigate('admin')}>Admin Dashboard</button>
      </nav>
      <div className="top-user">{user ? <><span className="avatar">{user.charAt(0).toUpperCase()}</span><span className="user-name">{user.split(' (')[0]}</span></> : <span className="user-name">Demo workspace</span>}</div>
    </header>

    {page === 'app' ? <main className="main">
      <div className="eyebrow">EMPLOYEE PORTAL</div>
      <section className="hero">
        <div><h1>Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}{user ? `, ${user.split(' (')[0]}` : ''}.</h1>
        <p>Manage your daily attendance in one simple place.</p></div>
        <div className="date-chip">{new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      </section>

      {!user ? <section className="panel login-panel">
        <div className="panel-heading"><div><div className="eyebrow">GET STARTED</div><h2>Employee login</h2><p className="muted">Enter your details to access the attendance portal.</p></div><div className="icon-circle">↗</div></div>
        <form onSubmit={login} className="login-form">
          <label>Full name<input value={nameInput} onChange={e => setNameInput(e.target.value)} placeholder="e.g. Gunjan Gohatre" /></label>
          <label>Work email<input type="email" value={emailInput} onChange={e => setEmailInput(e.target.value)} placeholder="name@company.com" /></label>
          <button className="primary" type="submit">Sign in <span>→</span></button>
        </form>
        <p className="hint">Demo login: use your name and any valid email address.</p>
      </section> : <>
        <section className="attendance-grid">
          <div className="panel action-panel">
            <div className="eyebrow">TODAY'S ATTENDANCE</div><h2>Make your day count.</h2><p className="muted">Record your working hours with check-in and check-out.</p>
            <div className="time-row">
              <div className="time-card"><span>CHECK IN</span><strong>{timeLabel(todayRecord?.checkIn)}</strong><small>{todayRecord?.checkIn ? 'Recorded' : 'Not yet recorded'}</small></div>
              <div className="time-card"><span>CHECK OUT</span><strong>{timeLabel(todayRecord?.checkOut)}</strong><small>{todayRecord?.checkOut ? 'Recorded' : 'Not yet recorded'}</small></div>
            </div>
            <div className="button-row">
              <button className="primary" onClick={checkIn} disabled={!!todayRecord?.checkIn}>↘ Check in</button>
              <button className="secondary" onClick={checkOut} disabled={!todayRecord?.checkIn || !!todayRecord?.checkOut}>↗ Check out</button>
            </div>
            <div className="status-line"><span className={todayRecord?.checkOut ? 'dot green' : todayRecord?.checkIn ? 'dot amber' : 'dot'}></span>{todayRecord?.checkOut ? 'Your attendance is complete for today.' : todayRecord?.checkIn ? 'You are currently checked in.' : 'You have not checked in yet.'}</div>
          </div>
          <div className="panel summary-panel"><div className="eyebrow">YOUR SUMMARY</div><h2>Attendance overview</h2>
            <div className="summary-number">{records.filter(r => r.employee === user).length}<span> total days recorded</span></div>
            <div className="summary-bottom"><div><strong>{records.filter(r => r.employee === user && r.checkOut).length}</strong><span>Completed</span></div><div><strong>{records.filter(r => r.employee === user && !r.checkOut).length}</strong><span>In progress</span></div></div>
          </div>
        </section>
        <section className="panel history-panel">
          <div className="section-heading"><div><div className="eyebrow">ACTIVITY</div><h2>My attendance</h2></div><button className="text-button" onClick={logout}>Sign out ↗</button></div>
          <AttendanceTable records={records.filter(r => r.employee === user)} />
        </section>
      </>}
    </main> : <main className="main">
      <div className="eyebrow">MANAGEMENT CONSOLE</div>
      <section className="hero"><div><h1>Attendance dashboard</h1><p>Monitor employee attendance and daily check-in activity.</p></div><div className="date-chip">Live local records</div></section>
      <section className="stats-grid">
        <Stat label="Total records" value={stats.total} icon="▤" />
        <Stat label="Completed" value={stats.completed} icon="✓" />
        <Stat label="In progress" value={stats.pending} icon="◷" />
        <Stat label="Employees" value={stats.employees} icon="♙" />
      </section>
      <section className="panel history-panel">
        <div className="section-heading"><div><div className="eyebrow">WORKFORCE ACTIVITY</div><h2>Attendance records</h2><p className="muted">Filter records by date and completion status.</p></div><button className="secondary small" onClick={() => {setFilterDate('');setFilterStatus('All')}}>Reset filters</button></div>
        <div className="filters">
          <label>Filter by date<input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} /></label>
          <label>Status<select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}><option>All</option><option>Completed</option><option>In progress</option></select></label>
          <div className="result-count">{filtered.length} record{filtered.length === 1 ? '' : 's'} found</div>
        </div>
        <AttendanceTable records={filtered} admin />
        {records.length === 0 && <div className="empty-note">No attendance records yet. Sign in through the Employee App and record a check-in to see it here.</div>}
      </section>
      <p className="dashboard-note">Note: This assessment demo stores records in this browser's local storage. Use the Employee App and Admin Dashboard in the same browser to share demo records.</p>
    </main>}
    {toast && <div className="toast">{toast}</div>}
    <footer>VAULTIX ATTENDANCE <span>•</span> Skill Assessment Demo</footer>
  </div>
}

function Stat({ label, value, icon }) {
  return <div className="panel stat-card"><div className="stat-icon">{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>
}
function AttendanceTable({ records, admin = false }) {
  if (!records.length) return <div className="empty-note">No attendance records to display yet.</div>
  return <div className="table-wrap"><table><thead><tr>{admin && <th>EMPLOYEE</th>}<th>DATE</th><th>CHECK IN</th><th>CHECK OUT</th><th>WORKING HOURS</th><th>STATUS</th></tr></thead><tbody>
    {records.map(r => <tr key={r.id}>{admin && <td className="employee-cell">{r.employee}</td>}<td>{prettyDate(r.date)}</td><td>{timeLabel(r.checkIn)}</td><td>{timeLabel(r.checkOut)}</td><td>{duration(r.checkIn, r.checkOut)}</td><td><span className={r.checkOut ? 'pill complete' : 'pill pending'}>{r.checkOut ? 'Completed' : 'In progress'}</span></td></tr>)}
  </tbody></table></div>
}

export default App
