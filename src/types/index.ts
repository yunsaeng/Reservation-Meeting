export interface MeetingRoom {
  id: number
  name: string
  location: string
  capacity: number
  created_at: string
  updated_at: string
}

export interface Reservation {
  id: number
  meeting_room_id: number
  reservation_date: string
  start_time: string
  end_time: string
  booker_name: string
  booker_phone: string
  password: string
  attendee_count: number
  status: 'active' | 'cancelled'
  created_at: string
  updated_at: string
  meeting_room?: MeetingRoom
}

export interface TimeSlot {
  start_time: string
  end_time: string
  is_available: boolean
  reservation_id?: number
  available_capacity?: number
  total_capacity?: number
}

export interface ReservationFormData {
  booker_name: string
  booker_phone: string
  password: string
  attendee_count: number
}

export interface ReservationQueryData {
  booker_phone: string
  password: string
}
