import { Search, Pencil, Trash2, Users } from 'lucide-react';
import Badge from '../ui/Badge';

export default function StudentTable({
  students,
  isLoading,
  search,
  statusFilter,
  departmentFilter,
  onSearchChange,
  onStatusChange,
  onDepartmentChange,
  onEdit,
  onDelete,
}) {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Student Directory</h2>
          <p className="card-subtitle">Live records persisted in PostgreSQL via Prisma ORM</p>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              type="search"
              className="input"
              placeholder="Search name, email, ID..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <select
            className="select"
            value={departmentFilter}
            onChange={(e) => onDepartmentChange(e.target.value)}
            aria-label="Filter by department"
          >
            <option value="">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Data Science">Data Science</option>
            <option value="Cloud Engineering">Cloud Engineering</option>
            <option value="Software Engineering">Software Engineering</option>
            <option value="Information Technology">Information Technology</option>
          </select>

          <select
            className="select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="GRADUATED">GRADUATED</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        {isLoading ? (
          <div className="empty-state">
            <h4>Loading student records...</h4>
            <p>Fetching live data from Express &amp; PostgreSQL</p>
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state">
            <Users size={32} />
            <h4>No matching students found</h4>
            <p>Adjust your search filters or add a new student record.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>GPA</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td>
                    <span className="code-badge">{student.studentCode}</span>
                  </td>
                  <td>
                    <div className="student-name">
                      {student.firstName} {student.lastName}
                    </div>
                    <div className="student-email">{student.email}</div>
                  </td>
                  <td>{student.department}</td>
                  <td>Sem {student.semester}</td>
                  <td>{Number(student.gpa).toFixed(2)}</td>
                  <td>
                    <Badge status={student.status} />
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => onEdit(student)}
                        title="Edit student"
                        aria-label={`Edit ${student.firstName} ${student.lastName}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon danger"
                        onClick={() => onDelete(student)}
                        title="Delete student"
                        aria-label={`Delete ${student.firstName} ${student.lastName}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

