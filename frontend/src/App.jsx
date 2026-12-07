import { useCallback, useEffect, useState } from 'react';
import { Users, UserCheck, Building2, GraduationCap } from 'lucide-react';
import { api } from './api/client';
import { useAuth } from './context/AuthContext';
import AuthPage from './components/auth/AuthPage';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import StatCard from './components/ui/StatCard';
import ToastStack from './components/ui/Toast';
import StudentTable from './components/students/StudentTable';
import StudentFormModal from './components/students/StudentFormModal';
import StudentDashboard from './components/dashboard/StudentDashboard';
import UserManagementPanel from './components/users/UserManagementPanel';
import ProfilePage from './components/profile/ProfilePage';
import SystemHealthPanel from './components/health/SystemHealthPanel';

export default function App() {
  const { user, isLoading: isAuthLoading, isAuthenticated, isAdmin, logout } = useAuth();

  const [activeView, setActiveView] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [health, setHealth] = useState(null);
  const [students, setStudents] = useState([]);
  const [myStudent, setMyStudent] = useState(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    departmentCount: 0,
    averageGpa: 0,
    departments: [],
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');

  const [isLoadingData, setIsLoadingData] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const loadData = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingData(true);
    try {
      const healthPromise = api
        .getHealth()
        .catch((err) => ({ status: 'degraded', database: 'disconnected', error: err.message }));

      if (isAdmin) {
        const [healthRes, studentsRes] = await Promise.all([
          healthPromise,
          api.getStudents({
            search,
            status: statusFilter,
            department: departmentFilter,
          }),
        ]);
        setHealth(healthRes);
        setStudents(studentsRes.data || []);
        if (studentsRes.stats) {
          setStats(studentsRes.stats);
        }
      } else {
        const [healthRes, studentRes] = await Promise.all([
          healthPromise,
          api.getMyStudent().catch(() => ({ data: null })),
        ]);
        setHealth(healthRes);
        setMyStudent(studentRes.data || null);
      }
    } catch (error) {
      notify('error', error.message || 'Failed to load data from backend');
    } finally {
      setIsLoadingData(false);
    }
  }, [isAuthenticated, isAdmin, search, statusFilter, departmentFilter, notify]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    } else {
      setActiveView('overview');
    }
  }, [isAuthenticated, loadData]);

  const handleCreateOrUpdate = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingStudent) {
        await api.updateStudent(editingStudent.id, payload);
        notify('success', 'Student record updated in PostgreSQL.');
      } else {
        await api.createStudent(payload);
        notify('success', 'New student record persisted to PostgreSQL.');
      }
      setModalOpen(false);
      setEditingStudent(null);
      await loadData();
    } catch (error) {
      notify('error', error.message || 'Failed to save student record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (student) => {
    const confirmed = window.confirm(
      `Delete student ${student.firstName} ${student.lastName} (${student.studentCode})?`
    );
    if (!confirmed) return;

    try {
      await api.deleteStudent(student.id);
      notify('success', 'Student record deleted.');
      await loadData();
    } catch (error) {
      notify('error', error.message || 'Failed to delete student record');
    }
  };

  const handleLogout = () => {
    logout();
    notify('success', 'Signed out cleanly.');
  };

  if (isAuthLoading) {
    return (
      <div className="empty-state" style={{ minHeight: '100vh', display: 'grid', placeContent: 'center' }}>
        <h4>Initializing SecureTrack...</h4>
        <p>Verifying session with backend API</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage onNotify={notify} />
        <ToastStack toasts={toasts} />
      </>
    );
  }

  const viewTitles = {
    overview: isAdmin ? 'Admin Dashboard' : 'Student Dashboard',
    students: 'Student Directory',
    users: 'User Access Control',
    profile: 'My Profile & Security',
    health: 'System Health & Diagnostics',
    courses: 'Courses',
    assignments: 'Assignments',
    grades: 'Grades',
    attendance: 'Attendance',
    announcements: 'Announcements',
  };

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        activeView={activeView}
        onSelectView={setActiveView}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <Topbar
          title={viewTitles[activeView] || 'SecureTrack'}
          health={health}
          isAdmin={isAdmin}
          onOpenSidebar={() => setSidebarOpen(true)}
          onRefresh={loadData}
          onAddStudent={() => {
            setEditingStudent(null);
            setModalOpen(true);
          }}
          isLoading={isLoadingData}
        />

        <main className="content-wrapper">
          {activeView === 'overview' && isAdmin ? (
            <>
              <section className="stats-grid" aria-label="Student metrics">
                <StatCard
                  label="Total Students"
                  value={stats.totalStudents}
                  subtext="Persisted in PostgreSQL"
                  icon={Users}
                  tone="blue"
                />
                <StatCard
                  label="Active Enrollments"
                  value={stats.activeStudents}
                  subtext="Currently enrolled"
                  icon={UserCheck}
                  tone="green"
                />
                <StatCard
                  label="Departments"
                  value={stats.departmentCount}
                  subtext="Academic programs"
                  icon={Building2}
                  tone="amber"
                />
                <StatCard
                  label="Average GPA"
                  value={Number(stats.averageGpa || 0).toFixed(2)}
                  subtext="4.0 scale"
                  icon={GraduationCap}
                  tone="sky"
                />
              </section>

              {stats.departments?.length ? (
                <div className="card">
                  <div className="card-header">
                    <div>
                      <h2 className="card-title">Enrollment by Department</h2>
                      <p className="card-subtitle">Live distribution across active student records</p>
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="dept-list">
                      {stats.departments.map((item) => {
                        const pct = stats.totalStudents
                          ? Math.round((item.count / stats.totalStudents) * 100)
                          : 0;
                        return (
                          <div key={item.department}>
                            <div className="dept-row-head">
                              <span style={{ fontWeight: 600 }}>{item.department}</span>
                              <span style={{ color: 'var(--text-muted)' }}>
                                {item.count} student{item.count === 1 ? '' : 's'} ({pct}%)
                              </span>
                            </div>
                            <div className="dept-bar-track">
                              <div className="dept-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : null}

              <StudentTable
                students={students}
                isLoading={isLoadingData}
                search={search}
                statusFilter={statusFilter}
                departmentFilter={departmentFilter}
                onSearchChange={setSearch}
                onStatusChange={setStatusFilter}
                onDepartmentChange={setDepartmentFilter}
                onEdit={(student) => {
                  setEditingStudent(student);
                  setModalOpen(true);
                }}
                onDelete={handleDelete}
              />
            </>
          ) : null}

          {activeView === 'overview' && !isAdmin ? (
            <StudentDashboard
              user={user}
              studentProfile={myStudent}
              onEditProfile={() => setActiveView('profile')}
            />
          ) : null}

          {activeView === 'students' && isAdmin ? (
            <StudentTable
              students={students}
              isLoading={isLoadingData}
              search={search}
              statusFilter={statusFilter}
              departmentFilter={departmentFilter}
              onSearchChange={setSearch}
              onStatusChange={setStatusFilter}
              onDepartmentChange={setDepartmentFilter}
              onEdit={(student) => {
                setEditingStudent(student);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          ) : null}

          {activeView === 'users' && isAdmin ? (
            <UserManagementPanel currentUser={user} onNotify={notify} />
          ) : null}

          {activeView === 'profile' ? <ProfilePage onNotify={notify} /> : null}

          {activeView === 'health' ? <SystemHealthPanel health={health} /> : null}

          {['courses', 'assignments', 'grades', 'attendance', 'announcements'].includes(activeView) ? (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">{viewTitles[activeView]}</h2>
              </div>
              <div className="card-body">
                <p style={{ color: 'var(--text-muted)' }}>
                  Module scaffolded. Backend endpoints available at /api/courses and /api/announcements.
                </p>
              </div>
            </div>
          ) : null}
        </main>
      </div>

      {isAdmin ? (
        <StudentFormModal
          isOpen={modalOpen}
          student={editingStudent}
          onClose={() => {
            setModalOpen(false);
            setEditingStudent(null);
          }}
          onSubmit={handleCreateOrUpdate}
          isSubmitting={isSubmitting}
        />
      ) : null}

      <ToastStack toasts={toasts} />
    </div>
  );
}
