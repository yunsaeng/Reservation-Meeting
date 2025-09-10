import { supabase } from '@/lib/supabase'
import { Reservation, ReservationFormData, ReservationQueryData, TimeSlot } from '@/types'
import { ValidationService } from './ValidationService'

export class ReservationService {
  /**
   * 예약 생성
   */
  static async createReservation(
    meetingRoomId: number,
    date: string,
    startTime: string,
    endTime: string,
    formData: ReservationFormData
  ): Promise<{ data: Reservation | null; error: string | null }> {
    try {
      // 입력값 검증
      const nameValidation = ValidationService.validateBookerName(formData.booker_name)
      if (!nameValidation.isValid) {
        return { data: null, error: nameValidation.error! }
      }

      const phoneValidation = ValidationService.validatePhoneNumber(formData.booker_phone)
      if (!phoneValidation.isValid) {
        return { data: null, error: phoneValidation.error! }
      }

      const passwordValidation = ValidationService.validatePassword(formData.password)
      if (!passwordValidation.isValid) {
        return { data: null, error: passwordValidation.error! }
      }

      const timeValidation = ValidationService.validateTimeSlot(startTime, endTime, date)
      if (!timeValidation.isValid) {
        return { data: null, error: timeValidation.error! }
      }

      // 회의실 수용인원 체크
      const { data: meetingRoom, error: roomError } = await supabase
        .from('meeting_rooms')
        .select('capacity')
        .eq('id', meetingRoomId)
        .single()

      if (roomError) {
        console.error('Error fetching meeting room:', roomError)
        return { data: null, error: '회의실 정보를 불러오는데 실패했습니다.' }
      }

      // 참석자 수 검증
      const attendeeValidation = ValidationService.validateAttendeeCount(formData.attendee_count, meetingRoom.capacity)
      if (!attendeeValidation.isValid) {
        return { data: null, error: attendeeValidation.error! }
      }

      // 해당 시간대의 기존 예약들 조회
      const { data: existingReservations, error: checkError } = await supabase
        .from('reservations')
        .select('attendee_count')
        .eq('meeting_room_id', meetingRoomId)
        .eq('reservation_date', date)
        .eq('status', 'active')
        .or(`and(start_time.lt.${endTime},end_time.gt.${startTime})`)

      if (checkError) {
        console.error('Error checking existing reservations:', checkError)
        return { data: null, error: '예약 가능 여부를 확인하는데 실패했습니다.' }
      }

      // 총 사용 인원 계산
      const totalUsedCapacity = existingReservations?.reduce((sum, reservation) => 
        sum + (reservation.attendee_count || 1), 0
      ) || 0

      const availableCapacity = meetingRoom.capacity - totalUsedCapacity

      if (formData.attendee_count > availableCapacity) {
        return { 
          data: null, 
          error: `선택한 시간대에 예약 가능한 인원이 부족합니다. (남은 인원: ${availableCapacity}명)` 
        }
      }

      // 예약 생성
      const { data, error } = await supabase
        .from('reservations')
        .insert({
          meeting_room_id: meetingRoomId,
          reservation_date: date,
          start_time: startTime,
          end_time: endTime,
          booker_name: formData.booker_name.trim(),
          booker_phone: formData.booker_phone,
          password: formData.password,
          attendee_count: formData.attendee_count,
          status: 'active'
        })
        .select(`
          *,
          meeting_room:meeting_rooms(*)
        `)
        .single()

      if (error) {
        console.error('Error creating reservation:', error)
        return { data: null, error: '예약 생성에 실패했습니다.' }
      }

      return { data, error: null }
    } catch (error) {
      console.error('Unexpected error:', error)
      return { data: null, error: '예상치 못한 오류가 발생했습니다.' }
    }
  }

  /**
   * 예약 조회 (휴대폰번호와 비밀번호로)
   */
  static async getReservationsByPhone(queryData: ReservationQueryData): Promise<{ data: Reservation[] | null; error: string | null }> {
    try {
      // 입력값 검증
      const phoneValidation = ValidationService.validatePhoneNumber(queryData.booker_phone)
      if (!phoneValidation.isValid) {
        return { data: null, error: phoneValidation.error! }
      }

      const passwordValidation = ValidationService.validatePassword(queryData.password)
      if (!passwordValidation.isValid) {
        return { data: null, error: passwordValidation.error! }
      }

      // 예약 조회
      const { data, error } = await supabase
        .from('reservations')
        .select(`
          *,
          meeting_room:meeting_rooms(*)
        `)
        .eq('booker_phone', queryData.booker_phone)
        .eq('password', queryData.password)
        .order('reservation_date', { ascending: true })
        .order('start_time', { ascending: true })

      if (error) {
        console.error('Error fetching reservations:', error)
        return { data: null, error: '예약 조회에 실패했습니다.' }
      }

      if (!data || data.length === 0) {
        return { data: null, error: '해당 정보로 등록된 예약이 없습니다.' }
      }

      return { data, error: null }
    } catch (error) {
      console.error('Unexpected error:', error)
      return { data: null, error: '예상치 못한 오류가 발생했습니다.' }
    }
  }

  /**
   * 예약 취소
   */
  static async cancelReservation(reservationId: number): Promise<{ success: boolean; error: string | null }> {
    try {
      // 예약 정보 조회
      const { data: reservation, error: fetchError } = await supabase
        .from('reservations')
        .select('*')
        .eq('id', reservationId)
        .single()

      if (fetchError) {
        console.error('Error fetching reservation:', fetchError)
        return { success: false, error: '예약 정보를 찾을 수 없습니다.' }
      }

      // 취소 가능 시간 검증
      const cancellationValidation = ValidationService.validateCancellationTime(
        reservation.start_time,
        reservation.reservation_date
      )
      if (!cancellationValidation.isValid) {
        return { success: false, error: cancellationValidation.error! }
      }

      // 예약 취소
      const { error } = await supabase
        .from('reservations')
        .update({ status: 'cancelled' })
        .eq('id', reservationId)

      if (error) {
        console.error('Error cancelling reservation:', error)
        return { success: false, error: '예약 취소에 실패했습니다.' }
      }

      return { success: true, error: null }
    } catch (error) {
      console.error('Unexpected error:', error)
      return { success: false, error: '예상치 못한 오류가 발생했습니다.' }
    }
  }

  /**
   * 특정 회의실의 시간대별 예약 현황 조회
   */
  static async getTimeSlots(meetingRoomId: number, date: string): Promise<{ data: TimeSlot[] | null; error: string | null }> {
    try {
      // 회의실 정보 조회
      const { data: meetingRoom, error: roomError } = await supabase
        .from('meeting_rooms')
        .select('capacity')
        .eq('id', meetingRoomId)
        .single()

      if (roomError) {
        console.error('Error fetching meeting room:', roomError)
        return { data: null, error: '회의실 정보를 불러오는데 실패했습니다.' }
      }

      // 기존 예약 조회
      const { data: reservations, error } = await supabase
        .from('reservations')
        .select('start_time, end_time, id, attendee_count')
        .eq('meeting_room_id', meetingRoomId)
        .eq('reservation_date', date)
        .eq('status', 'active')

      if (error) {
        console.error('Error fetching reservations:', error)
        return { data: null, error: '예약 현황을 불러오는데 실패했습니다.' }
      }

      // 시간대 생성 (9:00 ~ 18:00, 30분 단위)
      const timeSlots: TimeSlot[] = []
      const startHour = 9
      const endHour = 18
      const totalCapacity = meetingRoom.capacity

      for (let hour = startHour; hour < endHour; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
          const endTime = minute === 30 
            ? `${(hour + 1).toString().padStart(2, '0')}:00`
            : `${hour.toString().padStart(2, '0')}:30`

          // 해당 시간대의 예약들 찾기 (정확한 겹침 계산)
          const overlappingReservations = reservations?.filter(reservation => {
            // 시간을 분 단위로 변환하여 정확한 비교
            const timeToMinutes = (timeStr: string) => {
              const [hours, minutes] = timeStr.split(':').map(Number)
              return hours * 60 + minutes
            }
            
            const slotStart = timeToMinutes(startTime)
            const slotEnd = timeToMinutes(endTime)
            const resStart = timeToMinutes(reservation.start_time)
            const resEnd = timeToMinutes(reservation.end_time)
            
            // 겹치지 않는 경우: slot_end <= reservation_start OR slot_start >= reservation_end
            // 겹치는 경우: 위 조건의 반대
            return !(slotEnd <= resStart || slotStart >= resEnd)
          }) || []

          // 총 사용 인원 계산
          const totalUsedCapacity = overlappingReservations.reduce((sum, reservation) => 
            sum + (reservation.attendee_count || 1), 0
          )

          const availableCapacity = totalCapacity - totalUsedCapacity
          const isAvailable = availableCapacity > 0

          timeSlots.push({
            start_time: startTime,
            end_time: endTime,
            is_available: isAvailable,
            available_capacity: availableCapacity,
            total_capacity: totalCapacity,
            reservation_id: overlappingReservations.length > 0 ? overlappingReservations[0].id : undefined
          })
        }
      }

      return { data: timeSlots, error: null }
    } catch (error) {
      console.error('Unexpected error:', error)
      return { data: null, error: '예상치 못한 오류가 발생했습니다.' }
    }
  }
}
