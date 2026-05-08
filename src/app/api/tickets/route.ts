import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customerId, branchId, serviceId } = body;

    // Check how many people are currently waiting for this service
    const waitingTickets = await prisma.queueTicket.count({
      where: {
        branchId,
        serviceId,
        status: 'WAITING'
      }
    });

    // Create the ticket
    const newTicket = await prisma.queueTicket.create({
      data: {
        position: waitingTickets + 1,
        customerId,
        branchId,
        serviceId,
        status: 'WAITING'
      }
    });

    // Simple AI Heuristic for wait time
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    const avgServiceTime = service?.durationMins || 30;
    const estimatedWaitTimeMins = waitingTickets * avgServiceTime;

    return NextResponse.json({
      ticket: newTicket,
      estimatedWaitTimeMins,
      queueLength: waitingTickets
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const branchId = searchParams.get('branchId');

  const tickets = await prisma.queueTicket.findMany({
    where: branchId ? { branchId, status: { in: ['WAITING', 'SERVING'] } } : {},
    include: { customer: true, service: true },
    orderBy: { position: 'asc' }
  });

  return NextResponse.json(tickets);
}
