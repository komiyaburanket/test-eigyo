import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "@prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // テストユーザー（上長を先に作成）
  const manager = await prisma.salesperson.upsert({
    where: { email: "sato@example.com" },
    update: {},
    create: {
      name: "佐藤 部長",
      email: "sato@example.com",
      password: "$2b$10$dummy.hashed.password.for.seed", // 実際はbcryptでハッシュ化
      department: "営業本部",
      role: Role.manager,
    },
  });

  const user01 = await prisma.salesperson.upsert({
    where: { email: "yamada@example.com" },
    update: {},
    create: {
      name: "山田 太郎",
      email: "yamada@example.com",
      password: "$2b$10$dummy.hashed.password.for.seed",
      department: "東京営業部",
      role: Role.salesperson,
      managerId: manager.id,
    },
  });

  const user02 = await prisma.salesperson.upsert({
    where: { email: "suzuki@example.com" },
    update: {},
    create: {
      name: "鈴木 花子",
      email: "suzuki@example.com",
      password: "$2b$10$dummy.hashed.password.for.seed",
      department: "東京営業部",
      role: Role.salesperson,
      managerId: manager.id,
    },
  });

  // テスト顧客データ
  const cust01 = await prisma.customer.upsert({
    where: { id: 1 },
    update: {},
    create: {
      companyName: "株式会社A",
      contactName: "田中 一郎",
      phone: "03-1111-2222",
      email: "tanaka@company-a.example.com",
      address: "東京都千代田区丸の内1-1-1",
    },
  });

  const cust02 = await prisma.customer.upsert({
    where: { id: 2 },
    update: {},
    create: {
      companyName: "株式会社B",
      contactName: "伊藤 二郎",
      phone: "06-3333-4444",
      email: "ito@company-b.example.com",
      address: "大阪府大阪市中央区本町2-2-2",
    },
  });

  console.log("Seed completed:", {
    manager: manager.name,
    user01: user01.name,
    user02: user02.name,
    cust01: cust01.companyName,
    cust02: cust02.companyName,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
