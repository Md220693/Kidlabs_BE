const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // --------------------------------------------------------
  // 1. Create Roles
  // --------------------------------------------------------
  const roleList = [
    { name: "SUPER_ADMIN", description: "Full access to the system" },
    { name: "ADMIN", description: "Manage own events" },
    { name: "SUPPORT_ADMIN", description: "Read-only access" },
  ];

  await prisma.role.createMany({
    data: roleList,
    skipDuplicates: true,
  });

  const roles = await prisma.role.findMany();
  const roleMap = {};
  roles.forEach(r => (roleMap[r.name] = r));

  console.log("✅ Roles seeded");

  // --------------------------------------------------------
  // 2. Create Permissions
  // --------------------------------------------------------
  const permissionsList = [
    "create_event",
    "edit_event",
    "delete_event",
    "view_event",
    "book_ticket",
    "refund_ticket",
    "manage_users",
  ];

  for (const perm of permissionsList) {
    await prisma.permission.upsert({
      where: { name: perm },
      update: {},
      create: {
        name: perm,
        description: `Permission to ${perm}`,
      },
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const permMap = {};
  allPermissions.forEach(p => (permMap[p.name] = p));

  console.log("✅ Permissions seeded");

  // --------------------------------------------------------
  // 3. Assign Permissions to Roles
  // --------------------------------------------------------
  const rolePermissionsMap = {
    SUPER_ADMIN: permissionsList,

    ADMIN: [
      "create_event",
      "edit_event",
      "view_event",
      "delete_event",
    ],

    SUPPORT_ADMIN: [
      "view_event",
      "book_ticket",
    ],
  };

  for (const [roleName, perms] of Object.entries(rolePermissionsMap)) {
    const role = roleMap[roleName];
    if (!role) continue;

    for (const permName of perms) {
      const permission = permMap[permName];
      if (!permission) continue;

      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.roleId,
            permissionId: permission.permissionId,
          },
        },
        update: {},
        create: {
          roleId: role.roleId,
          permissionId: permission.permissionId,
        },
      });
    }
  }

  console.log("✅ Role permissions assigned");

  // --------------------------------------------------------
  // 4. Create Users (WITH HASHED PASSWORDS)
  // --------------------------------------------------------
  const hashedPassword = await bcrypt.hash("Admin@123", 10);

  const users = [
    {
      name: "Super Admin",
      email: "superadmin@kidlabs.com",
      role: "SUPER_ADMIN",
    },
    {
      name: "Admin",
      email: "admin@kidlabs.com",
      role: "ADMIN",
    },
    {
      name: "Support",
      email: "support@kidlabs.com",
      role: "SUPPORT_ADMIN",
    },
  ];

  for (const userData of users) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
      },
    });

    const role = roleMap[userData.role];
    if (!role) continue;

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.userId,
          roleId: role.roleId,
        },
      },
      update: {},
      create: {
        userId: user.userId,
        roleId: role.roleId,
      },
    });
  }

  console.log("✅ Users created and roles assigned");
}

main()
  .then(() => console.log("🌱 Database seeding completed."))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });