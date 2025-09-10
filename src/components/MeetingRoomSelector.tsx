'use client'

import { useState, useEffect } from 'react'
import { MeetingRoom } from '@/types'

interface MeetingRoomSelectorProps {
  onSelect: (meetingRoom: MeetingRoom) => void
  selectedRoom?: MeetingRoom | null
}

export default function MeetingRoomSelector({ onSelect, selectedRoom }: MeetingRoomSelectorProps) {
  const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchMeetingRooms()
  }, [])

  const fetchMeetingRooms = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/meeting-rooms')
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || '회의실 목록을 불러오는데 실패했습니다.')
      }

      setMeetingRooms(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">회의실 목록을 불러오는 중...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 mb-4">{error}</div>
        <button
          onClick={fetchMeetingRooms}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          다시 시도
        </button>
      </div>
    )
  }

  if (meetingRooms.length === 0) {
    return (
      <div className="text-center py-8 text-gray-600">
        등록된 회의실이 없습니다.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">회의실 선택</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {meetingRooms.map((room) => (
          <div
            key={room.id}
            onClick={() => onSelect(room)}
            className={`
              p-4 border-2 rounded-lg cursor-pointer transition-all duration-200
              ${selectedRoom?.id === room.id
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
              }
            `}
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-gray-800">{room.name}</h3>
              <span className="text-sm text-gray-500">{room.capacity}명</span>
            </div>
            <p className="text-sm text-gray-600">{room.location}</p>
            {selectedRoom?.id === room.id && (
              <div className="mt-2 text-sm text-blue-600 font-medium">
                ✓ 선택됨
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
