import {
  LayoutDashboard,
  Users,
  UserCog,
  UserCircle,
  Activity,
  ShieldCheck,
  LogOut,
  BookOpen,
  ClipboardList,
  GraduationCap,
  CalendarCheck,
  Megaphone,
} from 'lucide-react';

export default function Sidebar({
  user,
  activeView,
  onSelectView,
  onLogout,
  isOpen,
  onClose,
}) {
  const isAdmin = user?.role === 'ADMIN';

  const navItems = isAdmin
    ? [
        { id: 'overview', label: 'Admin Dashboard', icon: LayoutDashboard },
        { id: 'students', label: 'Student Directory', icon: Users },
        { id: 'users', label: 'User Access Control', icon: UserCog },
        { id: 'courses', label: 'Courses', icon: BookOpen },
        { id: 'announcements', label: 'Announcements', icon: Megaphone },
        { id: 'profile', label: 'My Profile', icon: UserCircle },
        { id: 'health', label: 'System Health', icon: Activity },
      ]
    : [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'profile', label: 'My Profile', icon: UserCircle },
        { id: 'courses', label: 'My Courses', icon: BookOpen },
        { id: 'assignments', label: 'Assignments', icon: ClipboardList },
        { id: 'grades', label: 'Grades', icon: GraduationCap },
        { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
        { id: 'announcements', label: 'Announcements', icon: Megaphone },
        { id: 'health', label: 'System Health', icon: Activity },
      ];

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand-mark">
            <ShieldCheck size={20} />
          </div>
          <div>
            <div className="brand-title">SecureTrack</div>
            <div className="brand-subtitle">{isAdmin ? 'Admin Console' : 'Student Portal'}</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="nav-section-label">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectView(item.id);
                  onClose();
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name">
                {user?.firstName} {user?.lastName}
              </div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
            <button type="button" className="logout-btn" onClick={onLogout} title="Sign out">
              <LogOut size={14} />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
