import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status } = await request.json();
    const ticket = await prisma.queueTicket.update({
      where: { id },
      data: { status }
    });
    return NextResponse.json(ticket);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update ticket' }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ticket = await prisma.queueTicket.findUnique({
      where: { id },
      include: { service: true, customer: true, branch: true }
    });

    if (!ticket) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // Calculate dynamic ETA
    const waitingBeforeMe = await prisma.queueTicket.count({
      where: {
        branchId: ticket.branchId,
        serviceId: ticket.serviceId,
        status: 'WAITING',
        position: { lt: ticket.position }
      }
    });

    const avgServiceTime = ticket.service.durationMins;
    const estimatedWaitTimeMins = waitingBeforeMe * avgServiceTime;

    return NextResponse.json({
      ...ticket,
      estimatedWaitTimeMins,
      peopleAhead: waitingBeforeMe
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch ticket' }, { status: 500 });
  }
}
