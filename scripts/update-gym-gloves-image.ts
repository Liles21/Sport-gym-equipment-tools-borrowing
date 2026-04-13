import {prisma} from '@/lib/prisma';

const GYM_GLOVES_IMAGE = 'https://images.pexels.com/photos/4761792/pexels-photo-4761792.jpeg?auto=compress&cs=tinysrgb&w=1200';

async function main() {
  const updated = await prisma.equipment.updateMany({
    where: {name: 'Gym Gloves'},
    data: {image: GYM_GLOVES_IMAGE},
  });

  console.log(`updated rows: ${updated.count}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
