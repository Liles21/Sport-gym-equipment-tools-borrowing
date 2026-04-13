import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';
import {verify} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export const runtime = 'nodejs';

export async function POST(request: NextRequest, {params}: {params: Promise<{id: string}>}) {
  try {
    const {id} = await params;

    // Verify authentication (Admin only)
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
    const {action, rejectionReason} = body;

    if (action !== 'approve' && action !== 'reject') {
      return apiError('Invalid action. Must be "approve" or "reject"');
    }

    // Check if borrow request exists
    const borrowRequest = await prisma.borrowRequest.findUnique({
      where: {id},
      include: {
        equipment: true,
        user: {select: {id: true, name: true, email: true}},
      },
    });

    if (!borrowRequest) {
      return apiError('Borrow request not found', 404);
    }

    if (borrowRequest.status !== 'PENDING') {
      return apiError('Request is not pending', 400);
    }

    if (action === 'approve') {
      // Check if equipment is available
      if (borrowRequest.equipment.quantity < borrowRequest.quantity) {
        return apiError('Equipment not available in requested quantity', 400);
      }

      // Deduct equipment quantity
      await prisma.equipment.update({
        where: {id: borrowRequest.equipmentId},
        data: {
          quantity: {decrement: borrowRequest.quantity},
        },
      });

      // Update borrow request to approved
      const updatedRequest = await prisma.borrowRequest.update({
        where: {id},
        data: {
          status: 'APPROVED',
        },
        include: {
          equipment: {select: {id: true, name: true}},
          user: {select: {id: true, name: true, email: true}},
        },
      });

      // Create notification
      await prisma.notification.create({
        data: {
          userId: borrowRequest.userId,
          type: 'APPROVAL',
          title: 'Borrow Request Approved',
          message: `Your request to borrow ${borrowRequest.equipment.name} has been approved. Please collect it before ${borrowRequest.borrowDate.toDateString()}`,
          link: `/borrow/${id}`,
        },
      });

      return apiSuccess(updatedRequest, 'Request approved successfully');
    } else {
      // Reject request
      const updatedRequest = await prisma.borrowRequest.update({
        where: {id},
        data: {
          status: 'REJECTED',
          rejectionReason: rejectionReason || 'Equipment not available',
        },
        include: {
          equipment: {select: {id: true, name: true}},
          user: {select: {id: true, name: true, email: true}},
        },
      });

      // Create notification
      await prisma.notification.create({
        data: {
          userId: borrowRequest.userId,
          type: 'REJECTION',
          title: 'Borrow Request Rejected',
          message: `Your request to borrow ${borrowRequest.equipment.name} has been rejected. Reason: ${rejectionReason || 'Equipment not available'}`,
          link: `/borrow/${id}`,
        },
      });

      return apiSuccess(updatedRequest, 'Request rejected successfully');
    }
  } catch (error) {
    console.error('Approve/Reject borrow request error:', error);
    return apiError('Internal server error', 500);
  }
}
