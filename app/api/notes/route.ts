import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get('q')
    const notes = await prisma.stockNote.findMany({
      where: q
        ? {
            OR: [
              { stockCode: { contains: q } },
              { stockName: { contains: q } },
            ],
          }
        : undefined,
      orderBy: { updatedAt: 'desc' },
      take: q ? 10 : undefined,
    })
    return NextResponse.json(notes)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 })
  }
}
