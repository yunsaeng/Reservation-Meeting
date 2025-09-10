import { NextRequest, NextResponse } from 'next/server'
import { MeetingRoomService } from '@/services/MeetingRoomService'

export async function GET(request: NextRequest) {
  try {
    const { data, error } = await MeetingRoomService.getAllMeetingRooms()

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
