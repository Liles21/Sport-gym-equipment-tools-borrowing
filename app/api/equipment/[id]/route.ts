import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';
import {sanitizeImageInput} from '@/lib/image-url';

export const runtime = 'nodejs';
import {verify} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function GET(request: NextRequest, {params}: {params: Promise<{id: string}>}) {
  try {
    const {id} = await params;

    const equipment = await prisma.equipment.findUnique({
      where: {id},
      include: {
        borrowRequests: {
          where: {status: 'APPROVED'},
          select: {id: true, quantity: true, returnDate: true},
        },
      },
    });

    if (!equipment) {
      return apiError('Equipment not found', 404);
    }

    return apiSuccess(equipment, 'Equipment fetched successfully');
  } catch (error) {
    console.error('Get equipment by ID error:', error);
    return apiError('Internal server error', 500);
  }
}

export async function PUT(request: NextRequest, {params}: {params: Promise<{id: string}>}) {
  try {
    const {id} = await params;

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

    // Check if equipment exists
    const existingEquipment = await prisma.equipment.findUnique({
      where: {id},
    });

    if (!existingEquipment) {
      return apiError('Equipment not found', 404);
    }

    const body = await request.json();
    const {name, description, category, image, totalQuantity, quantity, condition} = body;
    const safeImage = image !== undefined ? sanitizeImageInput(image) : undefined;

    const updatedEquipment = await prisma.equipment.update({
      where: {id},
      data: {
        ...(name !== undefined && {name}),
        ...(description !== undefined && {description}),
        ...(category !== undefined && {category}),
        ...(safeImage !== undefined && {image: safeImage}),
        ...(totalQuantity !== undefined && {totalQuantity}),
        ...(quantity !== undefined && {quantity}),
        ...(condition !== undefined && {condition}),
      },
    });

    return apiSuccess(updatedEquipment, 'Equipment updated successfully');
  } catch (error) {
    console.error('Update equipment error:', error);
    return apiError('Internal server error', 500);
  }
}

export async function DELETE(request: NextRequest, {params}: {params: Promise<{id: string}>}) {
  try {
    const {id} = await params;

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

    // Check if equipment exists
    const existingEquipment = await prisma.equipment.findUnique({
      where: {id},
    });

    if (!existingEquipment) {
      return apiError('Equipment not found', 404);
    }

    await prisma.equipment.delete({
      where: {id},
    });

    return apiSuccess({}, 'Equipment deleted successfully');
  } catch (error) {
    console.error('Delete equipment error:', error);
    return apiError('Internal server error', 500);
  }
}
