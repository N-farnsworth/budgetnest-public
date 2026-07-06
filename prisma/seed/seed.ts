import { prisma } from "../../src/lib/prisma";

async function main() {
  const household = await prisma.household.upsert({
    where: {
      id: "default-household",
    },
    update: {},
    create: {
      id: "default-household",
      name: "BudgetNest Household",
      profiles: {
        create: {
          name: "Nick",
        },
      },
    },
    include: {
      profiles: true,
    },
  });

  console.log("Seeded household:");
  console.log(JSON.stringify(household, null, 2));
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
