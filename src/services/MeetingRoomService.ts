import { supabase } from '@/lib/supabase'
import { MeetingRoom } from '@/types'

export class MeetingRoomService {
  /**
   * 모든 회의실 목록 조회
   */
  static async getAllMeetingRooms(): Promise<{ data: MeetingRoom[] | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('meeting_rooms')
        .select('*')
        .order('name')

      if (error) {
        console.error('Error fetching meeting rooms:', error)
        return { data: null, error: '회의실 목록을 불러오는데 실패했습니다.' }
      }

      return { data: data || [], error: null }
    } catch (error) {
      console.error('Unexpected error:', error)
      return { data: null, error: '예상치 못한 오류가 발생했습니다.' }
    }
  }

  /**
   * 특정 회의실 정보 조회
   */
  static async getMeetingRoomById(id: number): Promise<{ data: MeetingRoom | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('meeting_rooms')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Error fetching meeting room:', error)
        return { data: null, error: '회의실 정보를 불러오는데 실패했습니다.' }
      }

      return { data, error: null }
    } catch (error) {
      console.error('Unexpected error:', error)
      return { data: null, error: '예상치 못한 오류가 발생했습니다.' }
    }
  }

  /**
   * 회의실 정보 유효성 검증
   */
  static validateMeetingRoom(meetingRoom: Partial<MeetingRoom>): { isValid: boolean; error?: string } {
    if (!meetingRoom.name || meetingRoom.name.trim().length === 0) {
      return { isValid: false, error: '회의실 이름을 입력해주세요.' }
    }

    if (!meetingRoom.location || meetingRoom.location.trim().length === 0) {
      return { isValid: false, error: '회의실 위치를 입력해주세요.' }
    }

    if (!meetingRoom.capacity || meetingRoom.capacity <= 0) {
      return { isValid: false, error: '수용 인원은 1명 이상이어야 합니다.' }
    }

    if (meetingRoom.capacity > 100) {
      return { isValid: false, error: '수용 인원은 100명 이하여야 합니다.' }
    }

    return { isValid: true }
  }

  /**
   * 회의실별 예약 현황 계산
   */
  static async getMeetingRoomAvailability(meetingRoomId: number, date: string): Promise<{ data: any[] | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('reservations')
        .select('start_time, end_time, status')
        .eq('meeting_room_id', meetingRoomId)
        .eq('reservation_date', date)
        .eq('status', 'active')

      if (error) {
        console.error('Error fetching reservations:', error)
        return { data: null, error: '예약 현황을 불러오는데 실패했습니다.' }
      }

      return { data: data || [], error: null }
    } catch (error) {
      console.error('Unexpected error:', error)
      return { data: null, error: '예상치 못한 오류가 발생했습니다.' }
    }
  }
}
