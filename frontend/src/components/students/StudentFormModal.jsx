import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { validateStudentForm } from '../../utils/validation';

const DEPARTMENTS = [
  'Computer Science',
  'Cybersecurity',
  'Data Science',
  'Cloud Engineering',
  'Software Engineering',
  'Information Technology',
];

const INITIAL_FORM = {
  studentCode: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  department: 'Computer Science',
  semester: 1,
  gpa: 3.5,
  status: 'ACTIVE',
  address: '',
};

export default function StudentFormModal({ isOpen, student, onClose, onSubmit, isSubmitting }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (student) {
      setForm({
        studentCode: student.studentCode || '',
        firstName: student.firstName || '',
        lastName: student.lastName || '',
        email: student.email || '',
        phone: student.phone || '',
        department: student.department || 'Computer Science',
        semester: student.semester ?? 1,
        gpa: student.gpa ?? 0,
        status: student.status || 'ACTIVE',
        address: student.address || '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setErrors({});
  }, [student, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = validateStudentForm(form);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department.trim(),
      semester: Number(form.semester),
      gpa: Number(form.gpa),
      status: form.status,
      address: form.address.trim(),
    };

    if (form.studentCode.trim()) {
      payload.studentCode = form.studentCode.trim();
    }

    await onSubmit(payload);
  };

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{student ? 'Edit Student Record' : 'Add New Student'}</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="firstName">First Name *</label>
                <input
                  id="firstName"
                  className="input"
                  value={form.firstName}
                  onChange={updateField('firstName')}
                  placeholder="e.g. Aarav"
                />
                {errors.firstName ? <span className="form-error">{errors.firstName}</span> : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="lastName">Last Name *</label>
                <input
                  id="lastName"
                  className="input"
                  value={form.lastName}
                  onChange={updateField('lastName')}
                  placeholder="e.g. Sharma"
                />
                {errors.lastName ? <span className="form-error">{errors.lastName}</span> : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="email">Email Address *</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={updateField('email')}
                  placeholder="student@securetrack.edu"
                />
                {errors.email ? <span className="form-error">{errors.email}</span> : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="studentCode">Student ID Code (optional)</label>
                <input
                  id="studentCode"
                  className="input"
                  value={form.studentCode}
                  onChange={updateField('studentCode')}
                  placeholder="Auto-generated if empty"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="department">Department *</label>
                <select
                  id="department"
                  className="select"
                  value={form.department}
                  onChange={updateField('department')}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department ? <span className="form-error">{errors.department}</span> : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="status">Enrollment Status</label>
                <select
                  id="status"
                  className="select"
                  value={form.status}
                  onChange={updateField('status')}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="GRADUATED">GRADUATED</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="semester">Semester (1-12)</label>
                <input
                  id="semester"
                  type="number"
                  min="1"
                  max="12"
                  className="input"
                  value={form.semester}
                  onChange={updateField('semester')}
                />
                {errors.semester ? <span className="form-error">{errors.semester}</span> : null}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="gpa">GPA (0.0 - 4.0)</label>
                <input
                  id="gpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  className="input"
                  value={form.gpa}
                  onChange={updateField('gpa')}
                />
                {errors.gpa ? <span className="form-error">{errors.gpa}</span> : null}
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  className="input"
                  value={form.phone}
                  onChange={updateField('phone')}
                  placeholder="+1-555-0100"
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="address">Campus / Mailing Address</label>
                <textarea
                  id="address"
                  className="textarea"
                  value={form.address}
                  onChange={updateField('address')}
                  placeholder="Hall, building, or street address"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : student ? 'Save Changes' : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

