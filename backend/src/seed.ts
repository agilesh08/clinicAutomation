import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const admins = [
    { username: 'AgiProTn', plainPassword: '*Agilesh@2008' },
    { username: 'Admin', plainPassword: 'Admin@123' }
  ];

  for (const admin of admins) {
    const existingAdmin = await prisma.staff.findUnique({ where: { username: admin.username } });
    
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(admin.plainPassword, 10);
      await prisma.staff.create({
        data: {
          username: admin.username,
          passwordHash,
          role: 'ADMIN'
        }
      });
      console.log(`Created admin user: ${admin.username} / ${admin.plainPassword}`);
    } else {
      // Optionally update password if user exists
      const passwordHash = await bcrypt.hash(admin.plainPassword, 10);
      await prisma.staff.update({
        where: { username: admin.username },
        data: { passwordHash }
      });
      console.log(`Updated admin user: ${admin.username} / ${admin.plainPassword}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
