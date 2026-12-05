import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidEmail, isStrongPassword, validateStudentForm } from '../src/utils/validation.js';

test('isValidEmail validates standard email addresses', () => {
  assert.equal(isValidEmail('student@securetrack.edu'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail(''), false);
});

test('isStrongPassword enforces length, upper, lower, and digit rules', () => {
  assert.equal(isStrongPassword('SecurePass1'), true);
  assert.equal(isStrongPassword('weak'), false);
  assert.equal(isStrongPassword('alllowercase1'), false);
  assert.equal(isStrongPassword('NoDigitsHere'), false);
});

test('validateStudentForm catches missing fields and out-of-range GPA/semester', () => {
  const invalid = validateStudentForm({
    firstName: '',
    lastName: 'Doe',
    email: 'bad',
    department: 'Cybersecurity',
    semester: 15,
    gpa: 4.5,
  });

  assert.ok(invalid.firstName);
  assert.ok(invalid.email);
  assert.ok(invalid.semester);
  assert.ok(invalid.gpa);

  const valid = validateStudentForm({
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@securetrack.edu',
    department: 'Cybersecurity',
    semester: 4,
    gpa: 3.75,
  });
  assert.deepEqual(valid, {});
});

