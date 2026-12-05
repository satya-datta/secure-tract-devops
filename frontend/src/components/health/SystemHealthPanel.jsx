export default function SystemHealthPanel({ health }) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Runtime &amp; Infrastructure Health</h2>
          <p className="card-subtitle">Real-time status reported by Express backend &amp; PostgreSQL 17</p>
        </div>
      </div>

      <div className="health-grid">
        <div className="health-item">
          <div className="health-item-label">Backend Service</div>
          <div className="health-item-value">
            {health?.service || 'securetrack-backend'} ({health?.status || 'unknown'})
          </div>
        </div>

        <div className="health-item">
          <div className="health-item-label">PostgreSQL 17 Connection</div>
          <div className="health-item-value" style={{ color: health?.database === 'connected' ? 'var(--success)' : 'var(--danger)' }}>
            {health?.database || 'checking'}
          </div>
        </div>

        <div className="health-item">
          <div className="health-item-label">Environment &amp; Uptime</div>
          <div className="health-item-value">
            {health?.environment || 'development'} · {health?.uptimeSeconds ?? 0}s
          </div>
        </div>
      </div>
    </div>
  );
}

