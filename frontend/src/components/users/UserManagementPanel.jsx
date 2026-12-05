import { useCallback, useEffect, useState } from 'react';
import { Search, Shield } from 'lucide-react';
import { api } from '../../api/client';

export default function UserManagementPanel({ currentUser, onNotify }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.getUsers({ search, role: roleFilter });
      setUsers(response.data || []);
    } catch (error) {
      onNotify?.('error', error.message || 'Failed to load users');
    } finally {
      setIsLoading(false);
    }
  }, [search, roleFilter, onNotify]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleUpdateUser = async (targetUser, patch) => {
    setUpdatingId(targetUser.id);
    try {
      await api.updateUser(targetUser.id, patch);
      onNotify?.('success', `Updated access settings for ${targetUser.email}.`);
      await loadUsers();
    } catch (error) {
      onNotify?.('error', error.message || 'Failed to update user');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">User Access Control</h2>
          <p className="card-subtitle">Manage registered platform accounts, RBAC roles, and activation status</p>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              type="search"
              className="input"
              placeholder="Search user name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter users by role"
          >
            <option value="">All Roles</option>
            <option value="ADMIN">ADMIN</option>
            <option value="STUDENT">STUDENT</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        {isLoading ? (
          <div className="empty-state">
            <h4>Loading user accounts...</h4>
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <Shield size={32} />
            <h4>No matching user accounts</h4>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Linked Student</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Controls</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                const busy = updatingId === u.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="student-name">
                        {u.firstName} {u.lastName} {isSelf ? '(You)' : ''}
                      </div>
                      <div className="student-email">{u.email}</div>
                    </td>
                    <td>
                      <span className={`badge ${u.role === 'ADMIN' ? 'badge-info' : 'badge-success'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u.student ? (
                        <span className="code-badge">{u.student.studentCode}</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                        {u.isActive ? 'ACTIVE' : 'DISABLED'}
                      </span>
                    </td>
                    <td>
                      {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <select
                          className="select"
                          style={{ height: 32, fontSize: 12 }}
                          value={u.role}
                          disabled={isSelf || busy}
                          onChange={(e) => handleUpdateUser(u, { role: e.target.value })}
                          aria-label={`Change role for ${u.email}`}
                        >
                          <option value="STUDENT">STUDENT</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                          disabled={isSelf || busy}
                          onClick={() => handleUpdateUser(u, { isActive: !u.isActive })}
                        >
                          {u.isActive ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

