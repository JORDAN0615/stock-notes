import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

type Params = { params: Promise<{ name: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { name } = await params
  try {
    const note = await prisma.stockNote.findUnique({ where: { stockName: name } })
    if (!note) return NextResponse.json({ stockName: name, stockCode: null, noteText: '', updatedAt: null })
    return NextResponse.json(note)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch note' }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  const { name } = await params
  try {
    const body = await req.json()
    const { noteText, stockCode } = body as { noteText: string; stockCode?: string }
    const note = await prisma.stockNote.upsert({
      where: { stockName: name },
      update: { noteText, ...(stockCode !== undefined && { stockCode }) },
      create: { stockName: name, noteText, stockCode: stockCode ?? null },
    })
    return NextResponse.json(note)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save note' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { name } = await params
  try {
    await prisma.stockNote.delete({ where: { stockName: name } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 })
  }
}
