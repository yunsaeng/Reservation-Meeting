import { NextRequest, NextResponse } from 'next/server'
import { ReservationService } from '@/services/ReservationService'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const reservationId = parseInt(id)

    if (isNaN(reservationId)) {
      return NextResponse.json(
        { error: '올바른 예약 ID가 필요합니다.' },
        { status: 400 }
      )
    }

    const { success, error } = await ReservationService.cancelReservation(reservationId)

    if (!success) {
      return NextResponse.json(
        { error },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
