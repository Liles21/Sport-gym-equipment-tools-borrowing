import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime = 'nodejs';
import {verify} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function GET(request: NextRequest, {params}: {params: Promise<{id: string}>}) {
  try {
    const {id} = await params;

    // Verify authentication
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return apiError('Unauthorized', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = await verify(token);

    if (!payload) {
      return apiError('Invalid token', 401);
    }

    const borrowRequest = await prisma.borrowRequest.findUnique({
      where: {id},
      include: {
        user: {select: {id: true, name: true, email: true, phone: true}},
        equipment: {select: {id: true, name: true, image: true, description: true}},
      },
    });

    if (!borrowRequest) {
      return apiError('Borrow request not found', 404);
    }

    // Check authorization
    if (payload.role !== 'ADMIN' && borrowRequest.userId !== payload.userId) {
      return apiError('Forbidden', 403);
    }

    return apiSuccess(borrowRequest, 'Borrow request fetched successfully');
  } catch (error) {
    console.error('Get borrow request by ID error:', error);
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

    if (!payload) {
      return apiError('Invalid token', 401);
    }

    // Check if borrow request exists
    const borrowRequest = await prisma.borrowRequest.findUnique({
      where: {id},
      include: {equipment: true},
    });

    if (!borrowRequest) {
      return apiError('Borrow request not found', 404);
    }

    // Check authorization
    if (payload.role !== 'ADMIN' && borrowRequest.userId !== payload.userId) {
      return apiError('Forbidden', 403);
    }

    const body = await request.json();
    const {actualReturnDate, status} = body;

    // If marking as returned, update equipment quantity
    if (actualReturnDate || status === 'RETURNED') {
      if (borrowRequest.status !== 'APPROVED') {
        return apiError('Can only return approved requests', 400);
      }

      await prisma.equipment.update({
        where: {id: borrowRequest.equipmentId},
        data: {
          quantity: {increment: borrowRequest.quantity},
        },
      });

      const updatedRequest = await prisma.borrowRequest.update({
        where: {id},
        data: {
          actualReturnDate: actualReturnDate ? new Date(actualReturnDate) : new Date(),
          status: 'RETURNED',
          isOverdue: false,
        },
        include: {
          user: {select: {id: true, name: true, email: true}},
          equipment: {select: {id: true, name: true}},
        },
      });

      // Create notification
      await prisma.notification.create({
        data: {
          userId: borrowRequest.userId,
          type: 'RETURNED_CONFIRMATION',
          title: 'Equipment Returned',
          message: `Your request for ${borrowRequest.equipment.name} has been marked as returned.`,
          link: `/history/${id}`,
        },
      });

      return apiSuccess(updatedRequest, 'Equipment returned successfully');
    }

    return apiError('Invalid update parameters', 400);
  } catch (error) {
    console.error('Update borrow request error:', error);
    return apiError('Internal server error', 500);
  }
}
