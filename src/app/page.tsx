'use client'

import { useState } from 'react'
import MeetingRoomSelector from '@/components/MeetingRoomSelector'
import TimeSlotSelector from '@/components/TimeSlotSelector'
import ReservationForm from '@/components/ReservationForm'
import ReservationList from '@/components/ReservationList'
import { MeetingRoom, TimeSlot, ReservationFormData, Reservation } from '@/types'

type TabType = 'reservation' | 'inquiry'

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('reservation')
  const [selectedRoom, setSelectedRoom] = useState<MeetingRoom | null>(null)
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [successData, setSuccessData] = useState<Reservation | null>(null)

  const handleRoomSelect = (room: MeetingRoom) => {
    setSelectedRoom(room)
    setSelectedTimeSlot(null) // Reset time slot when room changes
  }

  const handleTimeSlotSelect = (timeSlot: TimeSlot) => {
    setSelectedTimeSlot(timeSlot)
  }

  const handleReservationSubmit = async (formData: ReservationFormData) => {
    if (!selectedRoom || !selectedTimeSlot) {
      throw new Error('회의실과 시간대를 선택해주세요.')
    }

    const response = await fetch('/api/reservations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        meetingRoomId: selectedRoom.id,
        date: new Date().toISOString().split('T')[0], // Today's date
        startTime: selectedTimeSlot.start_time,
        endTime: selectedTimeSlot.end_time,
        ...formData,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || '예약 생성에 실패했습니다.')
    }

    setSuccessData(result.data)
    setShowSuccessMessage(true)
    
    // Reset form
    setSelectedRoom(null)
    setSelectedTimeSlot(null)
  }

  const handleCancelReservation = async (reservationId: number) => {
    const response = await fetch(`/api/reservations/${reservationId}`, {
      method: 'DELETE',
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || '예약 취소에 실패했습니다.')
    }

    // Refresh the reservation list by triggering a re-render
    window.location.reload()
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    return `${hours}:${minutes}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-gray-900">
              회의실 예약 시스템
            </h1>
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('reservation')}
                className={`
                  px-4 py-2 text-sm font-medium rounded-md transition-colors
                  ${activeTab === 'reservation'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }
                `}
              >
                예약하기
              </button>
              <button
                onClick={() => setActiveTab('inquiry')}
                className={`
                  px-4 py-2 text-sm font-medium rounded-md transition-colors
                  ${activeTab === 'inquiry'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }
                `}
              >
                예약 조회
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'reservation' && (
          <div className="space-y-8">
            {/* Success Message */}
            {showSuccessMessage && successData && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0">
                    <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-green-800">예약이 완료되었습니다!</h3>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-green-700">
                  <div><span className="font-medium">예약 번호:</span> #{successData.id}</div>
                  <div><span className="font-medium">회의실:</span> {successData.meeting_room?.name}</div>
                  <div><span className="font-medium">날짜:</span> {new Date(successData.reservation_date).toLocaleDateString('ko-KR')}</div>
                  <div><span className="font-medium">시간:</span> {formatTime(successData.start_time)} - {formatTime(successData.end_time)}</div>
                  <div><span className="font-medium">예약자:</span> {successData.booker_name}</div>
                </div>
                <div className="mt-4">
                  <button
                    onClick={() => setShowSuccessMessage(false)}
                    className="text-sm text-green-600 hover:text-green-800 underline"
                  >
                    닫기
                  </button>
                </div>
              </div>
            )}

            {/* Reservation Steps */}
            <div className="space-y-8">
              <MeetingRoomSelector
                onSelect={handleRoomSelect}
                selectedRoom={selectedRoom}
              />

              {selectedRoom && (
                <TimeSlotSelector
                  meetingRoom={selectedRoom}
                  onSelect={handleTimeSlotSelect}
                  selectedSlot={selectedTimeSlot}
                />
              )}

              {selectedRoom && selectedTimeSlot && (
                <ReservationForm
                  meetingRoom={selectedRoom}
                  timeSlot={selectedTimeSlot}
                  onSubmit={handleReservationSubmit}
                />
              )}
            </div>
          </div>
        )}

        {activeTab === 'inquiry' && (
          <div className="max-w-2xl mx-auto">
            <ReservationList onCancelReservation={handleCancelReservation} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>© 2024 회의실 예약 시스템. 모든 권리 보유.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
