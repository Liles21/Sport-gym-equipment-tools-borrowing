import {prisma} from '@/lib/prisma';
import {getEquipmentImageSrc} from '@/lib/image-url';

async function main() {
  const items = await prisma.equipment.findMany();
  let updated = 0;

  for (const item of items) {
    const needsImage = !item.image || !item.image.trim();
    if (!needsImage) {
      continue;
    }

    const image = getEquipmentImageSrc(null, item.name, item.category);

    await prisma.equipment.update({
      where: {id: item.id},
      data: {image},
    });

    updated += 1;
    console.log(`updated: ${item.name}`);
  }

  console.log(`total updated: ${updated}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
