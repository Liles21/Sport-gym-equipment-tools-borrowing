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

    const {searchParams} = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    const where: any = payload.role === 'ADMIN' ? {} : {userId: payload.userId};

    if (status) {
      where.status = status;
    }

    const borrowRequests = await prisma.borrowRequest.findMany({
      where,
      include: {
        user: {select: {id: true, name: true, email: true}},
        equipment: {select: {id: true, name: true, image: true}},
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {createdAt: 'desc'},
    });

    const total = await prisma.borrowRequest.count({where});

    return apiSuccess(
      {
        borrowRequests,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      'Borrow requests fetched successfully'
    );
  } catch (error) {
    console.error('Get borrow requests error:', error);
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

    if (!payload || payload.role !== 'BORROWER') {
      return apiError('Forbidden - Borrowers only', 403);
    }

    const body = await request.json();
    const {equipmentId, quantity, borrowDate, returnDate} = body;

    if (!equipmentId || !borrowDate || !returnDate) {
      return apiError('Missing required fields: equipmentId, borrowDate, returnDate');
    }

    // Check if equipment exists and has availability
    const equipment = await prisma.equipment.findUnique({
      where: {id: equipmentId},
    });

    if (!equipment) {
      return apiError('Equipment not found', 404);
    }

    if (equipment.quantity < (quantity || 1)) {
      return apiError('Equipment not available in requested quantity', 400);
    }

    // Create borrow request
    const borrowRequest = await prisma.borrowRequest.create({
      data: {
        userId: payload.userId,
        equipmentId,
        quantity: quantity || 1,
        borrowDate: new Date(borrowDate),
        returnDate: new Date(returnDate),
        status: 'PENDING',
      },
      include: {
        user: {select: {id: true, name: true, email: true}},
        equipment: {select: {id: true, name: true}},
      },
    });

    return apiSuccess(borrowRequest, 'Borrow request created successfully', 201);
  } catch (error) {
    console.error('Create borrow request error:', error);
    return apiError('Internal server error', 500);
  }
}
