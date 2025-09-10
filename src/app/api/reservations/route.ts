import { NextRequest, NextResponse } from 'next/server'
import { ReservationService } from '@/services/ReservationService'
import { ReservationFormData, ReservationQueryData } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { meetingRoomId, date, startTime, endTime, ...formData }: {
      meetingRoomId: number
      date: string
      startTime: string
      endTime: string
    } & ReservationFormData = body

    if (!meetingRoomId || !date || !startTime || !endTime) {
      return NextResponse.json(
        { error: '필수 정보가 누락되었습니다.' },
        { status: 400 }
      )
    }

    const { data, error } = await ReservationService.createReservation(
      meetingRoomId,
      date,
      startTime,
      endTime,
      formData
    )

    if (error) {
      return NextResponse.json(
        { error },
        { status: 400 }
      )
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const bookerPhone = searchParams.get('bookerPhone')
    const password = searchParams.get('password')

    if (!bookerPhone || !password) {
      return NextResponse.json(
        { error: '휴대폰번호와 비밀번호가 필요합니다.' },
        { status: 400 }
      )
    }

    const queryData: ReservationQueryData = {
      booker_phone: bookerPhone,
      password: password
    }

    const { data, error } = await ReservationService.getReservationsByPhone(queryData)

    if (error) {
      return NextResponse.json(
        { error },
        { status: 400 }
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
