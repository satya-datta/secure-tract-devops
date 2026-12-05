import { Menu, Plus, RefreshCw } from 'lucide-react';

export default function Topbar({
  title,
  health,
  isAdmin,
  onOpenSidebar,
  onRefresh,
  onAddStudent,
  isLoading,
}) {
  const isHealthy = health?.status === 'ok' && health?.database === 'connected';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>
        <h1 className="page-heading">{title}</h1>
      </div>

      <div className="topbar-right">
        <div
          className={`health-pill ${health ? (isHealthy ? 'healthy' : 'unhealthy') : ''}`}
          title="Live API & PostgreSQL connectivity"
        >
          <span className="status-dot" />
          <span>{health ? (isHealthy ? 'API & DB Online' : 'DB Degraded') : 'Checking...'}</span>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RefreshCw size={15} />
          <span>Refresh</span>
        </button>

        {isAdmin ? (
          <button type="button" className="btn btn-primary" onClick={onAddStudent}>
            <Plus size={16} />
            <span>Add Student</span>
          </button>
        ) : null}
      </div>
    </header>
  );
}
