import {NextRequest} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime = 'nodejs';
import {verify} from '@/lib/auth';
import {apiSuccess, apiError} from '@/lib/api-response';

export async function GET(request: NextRequest) {
  try {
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

    if (payload.role === 'ADMIN') {
      // Admin dashboard stats
      const totalEquipment = await prisma.equipment.count();
      const totalQuantity = await prisma.equipment.aggregate({
        _sum: {totalQuantity: true},
      });

      const borrowedItems = await prisma.borrowRequest.count({
        where: {status: 'APPROVED'},
      });

      const overdueItems = await prisma.borrowRequest.count({
        where: {
          status: 'APPROVED',
          returnDate: {lt: new Date()},
        },
      });

      const availableItems = await prisma.equipment.aggregate({
        _sum: {quantity: true},
      });

      // Most borrowed equipment
      const mostBorrowed = await prisma.borrowRequest.groupBy({
        by: ['equipmentId'],
        _count: {id: true},
        orderBy: {_count: {id: 'desc'}},
        take: 5,
      });

      const mostBorrowedDetails = await prisma.equipment.findMany({
        where: {
          id: {in: mostBorrowed.map((item: any) => item.equipmentId)},
        },
        select: {
          id: true,
          name: true,
          image: true,
        },
      });

      const mostBorrowedEquipment = mostBorrowed.map((item: any) => {
        const equipment = mostBorrowedDetails.find((eq) => eq.id === item.equipmentId);

        return {
          id: item.equipmentId,
          name: equipment?.name || 'Unknown Equipment',
          image: equipment?.image || null,
          count: item._count.id,
        };
      });

      const recentBorrows = await prisma.borrowRequest.findMany({
        include: {
          equipment: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {createdAt: 'desc'},
        take: 5,
      });

      const pendingRequests = await prisma.borrowRequest.count({
        where: {status: 'PENDING'},
      });

      return apiSuccess(
        {
          totalEquipment,
          totalQuantity: totalQuantity._sum.totalQuantity || 0,
          borrowedItems,
          availableItems: availableItems._sum.quantity || 0,
          overdueItems,
          pendingRequests,
          mostBorrowedEquipment,
          recentBorrows,
        },
        'Admin dashboard stats fetched successfully'
      );
    } else {
      // Borrower dashboard stats
      const myBorrowRequests = await prisma.borrowRequest.findMany({
        where: {userId: payload.userId},
      });

      const borrowedCount = myBorrowRequests.filter((r: any) => r.status === 'APPROVED').length;
      const overdueCount = myBorrowRequests.filter(
        (r: any) => r.status === 'APPROVED' && r.returnDate < new Date()
      ).length;
      const returnedCount = myBorrowRequests.filter((r: any) => r.status === 'RETURNED').length;
      const pendingCount = myBorrowRequests.filter((r: any) => r.status === 'PENDING').length;

      const recentBorrows = await prisma.borrowRequest.findMany({
        where: {userId: payload.userId},
        include: {equipment: {select: {id: true, name: true, image: true}}},
        orderBy: {createdAt: 'desc'},
        take: 5,
      });

      return apiSuccess(
        {
          borrowedCount,
          overdueCount,
          returnedCount,
          pendingCount,
          recentBorrows,
        },
        'Borrower dashboard stats fetched successfully'
      );
    }
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return apiError('Internal server error', 500);
  }
}
