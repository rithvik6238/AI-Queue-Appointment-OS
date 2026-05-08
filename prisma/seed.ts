const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Create an Admin user
  const admin = await prisma.customer.upsert({
    where: { phone: '9999999999' },
    update: {},
    create: {
      name: 'Admin User',
      phone: '9999999999',
      role: 'ADMIN',
    },
  });

  // Create a Branch
  const branch = await prisma.branch.create({
    data: {
      name: 'Main Salon Branch',
      address: '123 Main Street, City',
    },
  });

  // Create Staff
  const staff1 = await prisma.staff.create({
    data: {
      name: 'John Doe',
      role: 'Stylist',
      branchId: branch.id,
    },
  });

  // Create Services
  const service1 = await prisma.service.create({
    data: {
      name: 'Haircut',
      price: 500,
      durationMins: 30,
      branchId: branch.id,
    },
  });

  const service2 = await prisma.service.create({
    data: {
      name: 'Hair Spa',
      price: 1500,
      durationMins: 60,
      branchId: branch.id,
    },
  });

  console.log({ admin, branch, staff1, service1, service2 });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
