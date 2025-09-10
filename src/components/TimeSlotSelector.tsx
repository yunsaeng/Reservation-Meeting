'use client'

import { useState, useEffect } from 'react'
import { MeetingRoom, TimeSlot } from '@/types'

interface TimeSlotSelectorProps {
  meetingRoom: MeetingRoom
  onSelect: (timeSlot: TimeSlot) => void
  selectedSlot?: TimeSlot | null
}

export default function TimeSlotSelector({ meetingRoom, onSelect, selectedSlot }: TimeSlotSelectorProps) {
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })

  useEffect(() => {
    if (meetingRoom.id) {
      fetchTimeSlots()
    }
  }, [meetingRoom.id, selectedDate])

  const fetchTimeSlots = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(
        `/api/time-slots?meetingRoomId=${meetingRoom.id}&date=${selectedDate}`
      )
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || '시간대 정보를 불러오는데 실패했습니다.')
      }

      setTimeSlots(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    return `${hours}:${minutes}`
  }

  const isPastTime = (timeSlot: TimeSlot) => {
    const now = new Date()
    const slotTime = new Date(`${selectedDate}T${timeSlot.start_time}`)
    return slotTime < now
  }

  const availableSlots = timeSlots.filter(slot => slot.is_available && !isPastTime(slot))
  const reservedSlots = timeSlots.filter(slot => !slot.is_available)

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-semibold text-gray-800">
          {meetingRoom.name} - 시간대 선택
        </h2>
        <div className="flex items-center gap-2">
          <label htmlFor="date" className="text-sm font-medium text-gray-700">
            날짜:
          </label>
          <input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {loading && (
        <div className="flex justify-center items-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">시간대를 불러오는 중...</span>
        </div>
      )}

      {error && (
        <div className="text-center py-4">
          <div className="text-red-600 mb-2">{error}</div>
          <button
            onClick={fetchTimeSlots}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors"
          >
            다시 시도
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {timeSlots.map((slot) => {
              const isPast = isPastTime(slot)
              const isSelected = selectedSlot?.start_time === slot.start_time
              const isReserved = !slot.is_available
              
              return (
                <button
                  key={`${slot.start_time}-${slot.end_time}`}
                  onClick={() => !isPast && slot.is_available && onSelect(slot)}
                  disabled={!slot.is_available || isPast}
                  className={`
                    p-2 text-xs rounded border transition-all duration-200
                    ${isSelected
                      ? 'bg-blue-500 text-white border-blue-500'
                      : slot.is_available && !isPast
                        ? 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                        : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                    }
                  `}
                >
                  <div className="font-medium">{formatTime(slot.start_time)}</div>
                  <div className="text-xs opacity-75">{formatTime(slot.end_time)}</div>
                  {isPast ? (
                    <div className="text-xs mt-1 text-red-500">과거</div>
                  ) : slot.available_capacity === 0 ? (
                    <div className="text-xs mt-1 text-red-500">인원 가득</div>
                  ) : (
                    <div className="text-xs mt-1 text-green-600">
                      남은 인원 {slot.available_capacity}명
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-white border border-gray-300 rounded"></div>
              <span>예약 가능</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-gray-100 border border-gray-200 rounded"></div>
              <span>예약 불가</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span>선택됨</span>
            </div>
          </div>

          {availableSlots.length === 0 && (
            <div className="text-center py-8 text-gray-600">
              선택한 날짜에 예약 가능한 시간대가 없습니다.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
