function Header({ role, onRoleChange, onAddTransaction, latestDateLabel }) {
  return (
    <header className="app-header panel">
      <div>
        <span className="header-kicker">Finance Dashboard Demo</span>
        <h1>Track money with clarity, not clutter.</h1>
        <p className="header-copy">
          A simple personal-finance style dashboard built with mock data, role-aware actions, and focused
          interactions for exploring financial activity.
        </p>
      </div>

      <div className="header-toolbar">
        <div className="toolbar-row">
          <div className="control-group">
            <label htmlFor="role-select">Demo role</label>
            <select
              id="role-select"
              className="role-select"
              value={role}
              onChange={(event) => onRoleChange(event.target.value)}
            >
              <option value="viewer">Viewer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {role === 'admin' ? (
            <button type="button" className="button button-primary" onClick={onAddTransaction}>
              Add transaction
            </button>
          ) : (
            <button type="button" className="button button-secondary" disabled>
              Switch to Admin to edit
            </button>
          )}
        </div>

        <div className="header-note">
          <span className={`status-chip ${role === 'admin' ? 'status-chip-admin' : 'status-chip-viewer'}`}>
            {role === 'admin' ? 'Admin can add or edit transactions' : 'Viewer can only inspect data'}
          </span>
          <span className="status-chip status-chip-admin">{latestDateLabel}</span>
        </div>
      </div>
    </header>
  )
}

export default Header
