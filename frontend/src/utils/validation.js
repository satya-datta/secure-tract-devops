export function isValidEmail(email) {
  return Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));
}

export function isStrongPassword(password) {
  return Boolean(
    password &&
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password)
  );
}

export function validateStudentForm(form) {
  const errors = {};
  if (!form.firstName?.trim()) errors.firstName = 'First name is required';
  if (!form.lastName?.trim()) errors.lastName = 'Last name is required';
  if (!isValidEmail(form.email)) errors.email = 'Valid email is required';
  if (!form.department?.trim()) errors.department = 'Department is required';

  const semester = Number(form.semester);
  if (Number.isNaN(semester) || semester < 1 || semester > 12) {
    errors.semester = 'Semester must be between 1 and 12';
  }

  const gpa = Number(form.gpa);
  if (Number.isNaN(gpa) || gpa < 0 || gpa > 4) {
    errors.gpa = 'GPA must be between 0.0 and 4.0';
  }

  return errors;
}

