import { GraduationCap, BookOpen, Award, Shield } from 'lucide-react';
import StatCard from '../ui/StatCard';
import Badge from '../ui/Badge';

export default function StudentDashboard({ user, studentProfile, onEditProfile }) {
  const profile = studentProfile || user?.student;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              Welcome back, {user?.firstName} {user?.lastName}
            </h2>
            <p className="card-subtitle">
              Student Self-Service Portal · Role-Based Access Enabled
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={onEditProfile}>
            Manage My Profile
          </button>
        </div>
      </div>

      {profile ? (
        <>
          <section className="stats-grid">
            <StatCard
              label="Student ID"
              value={profile.studentCode}
              subtext="University identifier"
              icon={Shield}
              tone="blue"
            />
            <StatCard
              label="Department"
              value={profile.department}
              subtext="Enrolled program"
              icon={BookOpen}
              tone="amber"
            />
            <StatCard
              label="Current Semester"
              value={`Sem ${profile.semester}`}
              subtext="Academic term"
              icon={GraduationCap}
              tone="sky"
            />
            <StatCard
              label="Cumulative GPA"
              value={Number(profile.gpa || 0).toFixed(2)}
              subtext="4.0 scale"
              icon={Award}
              tone="green"
            />
          </section>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Academic &amp; Contact Record</h3>
                <p className="card-subtitle">Synchronized directly with PostgreSQL</p>
              </div>
              <Badge status={profile.status} />
            </div>
            <div className="card-body">
              <div className="detail-list">
                <div>
                  <div className="detail-item-label">Full Name</div>
                  <div className="detail-item-value">
                    {profile.firstName} {profile.lastName}
                  </div>
                </div>
                <div>
                  <div className="detail-item-label">University Email</div>
                  <div className="detail-item-value">{profile.email}</div>
                </div>
                <div>
                  <div className="detail-item-label">Phone Number</div>
                  <div className="detail-item-value">{profile.phone || 'Not provided'}</div>
                </div>
                <div>
                  <div className="detail-item-label">Enrollment Date</div>
                  <div className="detail-item-value">
                    {new Date(profile.enrollmentDate).toLocaleDateString()}
                  </div>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div className="detail-item-label">Campus / Mailing Address</div>
                  <div className="detail-item-value">{profile.address || 'Not provided'}</div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="card">
          <div className="empty-state">
            <h4>No student academic record linked</h4>
            <p>Contact an administrator if your academic profile needs to be linked.</p>
          </div>
        </div>
      )}
    </div>
  );
}

