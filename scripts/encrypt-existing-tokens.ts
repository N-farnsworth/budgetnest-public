import { prisma } from "../src/lib/prisma";
import { encrypt, decrypt } from "../src/lib/crypto";

async function main() {
  const items = await prisma.plaidItem.findMany();
  let migrated = 0;
  let skipped = 0;

  for (const item of items) {
    // Check if already encrypted by attempting decrypt
    try {
      decrypt(item.accessToken);
      skipped++;
      continue;
    } catch {
      // Not valid ciphertext — this is a plaintext token, encrypt it
    }

    const encrypted = encrypt(item.accessToken);
    await prisma.plaidItem.update({
      where: { id: item.id },
      data: { accessToken: encrypted },
    });
    migrated++;
  }

  console.log(`Done. Migrated: ${migrated}, Already encrypted: ${skipped}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
