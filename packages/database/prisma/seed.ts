import { prisma } from "../src/index.js";

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@boilerplate.dev" },
    update: {},
    create: {
      email: "demo@boilerplate.dev",
      name: "Demo User",
      posts: {
        create: [
          {
            title: "Hello Prisma",
            content: "First post created by the seed script.",
            published: true,
          },
          {
            title: "Draft post",
            published: false,
          },
        ],
      },
    },
  });

  console.log(`Seeded user: ${user.email}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
