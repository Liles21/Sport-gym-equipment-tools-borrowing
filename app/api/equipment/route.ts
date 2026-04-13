import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';
import {sanitizeImageInput} from '@/lib/image-url';

export const runtime = 'nodejs';
import {verify} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
    const {searchParams} = new URL(request.url);
    const category = searchParams.get('category');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const where = category ? {category} : {};

    const equipment = await prisma.equipment.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {createdAt: 'desc'},
    });

    const total = await prisma.equipment.count({where});

    return apiSuccess(
      {
        equipment,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      'Equipment fetched successfully'
    );
  } catch (error) {
    console.error('Get equipment error:', error);
    return apiError('Internal server error', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return apiError('Unauthorized', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = await verify(token);

    if (!payload || payload.role !== 'ADMIN') {
      return apiError('Forbidden - Admin only', 403);
    }

    const body = await request.json();
    const {name, description, category, image, totalQuantity, quantity, condition} = body;
    const safeImage = sanitizeImageInput(image);

    if (!name || !category) {
      return apiError('Missing required fields: name, category');
    }

    const parsedTotal = Math.max(1, parseInt(String(totalQuantity || 1), 10) || 1);
    const parsedAvailableRaw = parseInt(String(quantity ?? parsedTotal), 10);
    const parsedAvailable = Math.max(0, Math.min(parsedTotal, Number.isNaN(parsedAvailableRaw) ? parsedTotal : parsedAvailableRaw));

    const equipment = await prisma.equipment.create({
      data: {
        name,
        description,
        category,
        image: safeImage,
        totalQuantity: parsedTotal,
        quantity: parsedAvailable,
        condition: condition || 'GOOD',
      },
    });

    return apiSuccess(equipment, 'Equipment created successfully', 201);
  } catch (error) {
    console.error('Create equipment error:', error);
    return apiError('Internal server error', 500);
  }
}
