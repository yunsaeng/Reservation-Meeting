import { NextRequest, NextResponse } from 'next/server'
import { ReservationService } from '@/services/ReservationService'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const meetingRoomId = searchParams.get('meetingRoomId')
    const date = searchParams.get('date')

    if (!meetingRoomId || !date) {
      return NextResponse.json(
        { error: '회의실 ID와 날짜가 필요합니다.' },
        { status: 400 }
      )
    }

    const { data, error } = await ReservationService.getTimeSlots(
      parseInt(meetingRoomId),
      date
    )

    if (error) {
      return NextResponse.json(
        { error },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
