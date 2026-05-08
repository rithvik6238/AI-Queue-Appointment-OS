import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const branchId = searchParams.get('branchId');

  if (!branchId) return NextResponse.json({ error: 'branchId is required' }, { status: 400 });

  const services = await prisma.service.findMany({
    where: { branchId }
  });
  return NextResponse.json(services);
}
