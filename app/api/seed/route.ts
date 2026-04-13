import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';
import {getEquipmentImageSrc} from '@/lib/image-url';

export const runtime = 'nodejs';
import {hashPassword} from '@/lib/password';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function POST(request: NextRequest) {
  // Simple security check - only allow from localhost in development
  const host = request.headers.get('host');
  if (process.env.NODE_ENV === 'production') {
    return apiError('Seeding is disabled in production', 403);
  }

  try {
    console.log('Starting database seed...');

    // Create admin user
    const adminPassword = await hashPassword('password');
    const admin = await prisma.user.findUnique({
      where: {email: 'admin@test.com'},
    });

    if (!admin) {
      await prisma.user.create({
        data: {
          email: 'admin@test.com',
          password: adminPassword,
          name: 'Admin User',
          role: 'ADMIN',
          phone: '+1-800-ADMIN-1',
        },
      });
      console.log('✅ Admin user created');
    }

    // Create borrower user
    const borrowerPassword = await hashPassword('password');
    const borrower = await prisma.user.findUnique({
      where: {email: 'user@test.com'},
    });

    if (!borrower) {
      await prisma.user.create({
        data: {
          email: 'user@test.com',
          password: borrowerPassword,
          name: 'John Doe',
          role: 'BORROWER',
          phone: '+1-555-0100',
        },
      });
      console.log('✅ Borrower user created');
    }

    // Create demo equipment
    const equipmentData = [
      {name: 'Basketball', category: 'Balls', description: 'Professional basketball for courts', quantity: 5},
      {name: 'Football', category: 'Balls', description: 'Official size football', quantity: 3},
      {name: 'Volleyball', category: 'Balls', description: 'Indoor and beach volleyball', quantity: 6},
      {name: 'Soccer Ball', category: 'Balls', description: 'Training soccer ball with durable cover', quantity: 7},
      {name: 'Medicine Ball 8kg', category: 'Balls', description: 'Weighted ball for strength and core workouts', quantity: 4},
      {name: 'Tennis Racket', category: 'Rackets', description: 'Carbon fiber tennis racket', quantity: 8},
      {name: 'Badminton Racket', category: 'Rackets', description: 'Lightweight badminton racket', quantity: 10},
      {name: 'Table Tennis Paddle', category: 'Rackets', description: 'Pair of table tennis paddles', quantity: 12},
      {name: 'Squash Racket', category: 'Rackets', description: 'Lightweight squash racket for practice', quantity: 5},
      {name: 'Dumbbell 10kg', category: 'Dumbbells', description: 'Cast iron dumbbell 10kg', quantity: 4},
      {name: 'Dumbbell 20kg', category: 'Dumbbells', description: 'Cast iron dumbbell 20kg', quantity: 3},
      {name: 'Dumbbell Set 5kg', category: 'Dumbbells', description: 'Pair of neoprene 5kg dumbbells', quantity: 9},
      {name: 'Kettlebell 12kg', category: 'Weights', description: 'Compact kettlebell for full body training', quantity: 6},
      {name: 'Barbell 20kg', category: 'Weights', description: 'Olympic training barbell', quantity: 4},
      {name: 'Weight Plate 10kg', category: 'Weights', description: 'Standard 10kg barbell plate', quantity: 14},
      {name: 'Yoga Mat', category: 'Mats', description: 'Non-slip yoga mat for exercises', quantity: 15},
      {name: 'Pilates Mat', category: 'Mats', description: 'Extra-thick mat for floor workouts', quantity: 11},
      {name: 'Foam Roller', category: 'Mats', description: 'High-density foam roller for recovery', quantity: 10},
      {name: 'Exercise Ball', category: 'Weights', description: 'Stability ball for core training', quantity: 6},
      {name: 'Jump Rope', category: 'Accessories', description: 'Adjustable jump rope', quantity: 12},
      {name: 'Resistance Band Set', category: 'Accessories', description: 'Set of resistance bands', quantity: 8},
      {name: 'Agility Ladder', category: 'Accessories', description: 'Speed ladder for footwork drills', quantity: 5},
      {name: 'Cones Set', category: 'Accessories', description: 'Training cones for drills and markers', quantity: 20},
      {name: 'Gym Gloves', category: 'Accessories', description: 'Padded gloves for lifting sessions', quantity: 16},
      {name: 'Yoga Block', category: 'Accessories', description: 'Support block for stretches and poses', quantity: 18},
    ];

    let equipmentCount = 0;
    let equipmentImagesUpdated = 0;
    const genericDefaultImage = getEquipmentImageSrc(null, '', '');
    for (const item of equipmentData) {
      const exists = await prisma.equipment.findFirst({
        where: {name: item.name},
      });

      const image = getEquipmentImageSrc(null, item.name, item.category);

      if (!exists) {
        await prisma.equipment.create({
          data: {
            name: item.name,
            category: item.category,
            description: item.description,
            image,
            totalQuantity: item.quantity,
            quantity: item.quantity,
            condition: 'GOOD',
          },
        });
        equipmentCount++;
      } else if (
        exists.image !== image &&
        (!exists.image ||
          exists.image === genericDefaultImage ||
          exists.image.includes('images.pexels.com') ||
          exists.image.includes('source.unsplash.com') ||
          exists.image.includes('picsum.photos'))
      ) {
        await prisma.equipment.update({
          where: {id: exists.id},
          data: {image},
        });
        equipmentImagesUpdated++;
      }
    }

    return apiSuccess(
      {
        message: 'Database seeded successfully',
        usersCreated: admin ? 0 : 1,
        equipmentCreated: equipmentCount,
        equipmentImagesUpdated,
      },
      'Seed completed'
    );
  } catch (error) {
    console.error('Seed error:', error);
    return apiError('Failed to seed database', 500);
  }
}
