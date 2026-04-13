import {prisma} from '@/lib/prisma';

async function main() {
  const items = await prisma.equipment.findMany({
    select: {name: true, image: true},
    orderBy: {name: 'asc'},
  });

  for (const item of items) {
    if (!item.image) {
      console.log(`MISSING | ${item.name}`);
      continue;
    }

    try {
      const response = await fetch(item.image, {method: 'HEAD'});
      const contentType = response.headers.get('content-type') || '';
      const isImage = contentType.startsWith('image/');
      console.log(`${response.status} | ${isImage ? 'IMAGE' : 'NON-IMAGE'} | ${item.name} | ${item.image}`);
    } catch (error) {
      console.log(`ERROR | ${item.name} | ${item.image} | ${(error as Error).message}`);
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
