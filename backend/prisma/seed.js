const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: { description: 'Platform administrator with full student and user management access' },
    create: {
      name: 'ADMIN',
      description: 'Platform administrator with full student and user management access',
    },
  });

  const studentRole = await prisma.role.upsert({
    where: { name: 'STUDENT' },
    update: { description: 'Student user with self-service dashboard and profile access' },
    create: {
      name: 'STUDENT',
      description: 'Student user with self-service dashboard and profile access',
    },
  });

  const adminPass = process.env.SEED_ADMIN_PASSWORD;
  const studentPass = process.env.SEED_STUDENT_PASSWORD;

  if (adminPass) {
    const adminHash = await bcrypt.hash(adminPass, 12);
    await prisma.user.upsert({
      where: { email: 'admin@securetrack.edu' },
      update: { roleId: adminRole.id, isActive: true },
      create: {
        email: 'admin@securetrack.edu',
        passwordHash: adminHash,
        firstName: 'System',
        lastName: 'Administrator',
        roleId: adminRole.id,
        isActive: true,
      },
    });
  }

  let studentUser = null;
  if (studentPass) {
    const studentHash = await bcrypt.hash(studentPass, 12);
    studentUser = await prisma.user.upsert({
      where: { email: 'aarav.sharma@securetrack.edu' },
      update: { roleId: studentRole.id, isActive: true },
      create: {
        email: 'aarav.sharma@securetrack.edu',
        passwordHash: studentHash,
        firstName: 'Aarav',
        lastName: 'Sharma',
        roleId: studentRole.id,
        isActive: true,
      },
    });
  }

  const sampleStudents = [
    {
      studentCode: 'STU-2026-001',
      firstName: 'Aarav',
      lastName: 'Sharma',
      email: 'aarav.sharma@securetrack.edu',
      phone: '+1-555-0101',
      department: 'Computer Science',
      semester: 6,
      gpa: 3.85,
      status: 'ACTIVE',
      address: '101 Turing Hall, Innovation Campus',
      userId: studentUser ? studentUser.id : null,
    },
    {
      studentCode: 'STU-2026-002',
      firstName: 'Maya',
      lastName: 'Patel',
      email: 'maya.patel@securetrack.edu',
      phone: '+1-555-0102',
      department: 'Cybersecurity',
      semester: 4,
      gpa: 3.92,
      status: 'ACTIVE',
      address: '204 Hopper Building, North Quad',
      userId: null,
    },
    {
      studentCode: 'STU-2026-003',
      firstName: 'Liam',
      lastName: 'Chen',
      email: 'liam.chen@securetrack.edu',
      phone: '+1-555-0103',
      department: 'Data Science',
      semester: 8,
      gpa: 3.74,
      status: 'GRADUATED',
      address: '309 Lovelace Center, West Campus',
      userId: null,
    },
  ];

  for (const student of sampleStudents) {
    await prisma.student.upsert({
      where: { email: student.email },
      update: student.userId ? { userId: student.userId } : {},
      create: student,
    });
  }

  console.log('Seeded roles:', adminRole.name, studentRole.name);
  console.log('Seeded sample students:', sampleStudents.length);
  if (adminPass) console.log('Seeded admin user: admin@securetrack.edu');
  if (studentPass) console.log('Seeded student user: aarav.sharma@securetrack.edu');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
