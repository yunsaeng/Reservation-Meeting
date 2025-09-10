'use client'

import { useState } from 'react'
import { Reservation, ReservationQueryData } from '@/types'
import ReservationCancellation from './ReservationCancellation'

interface ReservationListProps {
  onCancelReservation: (reservationId: number) => Promise<void>
}

export default function ReservationList({ onCancelReservation }: ReservationListProps) {
  const [queryData, setQueryData] = useState<ReservationQueryData>({
    booker_phone: '',
    password: ''
  })
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showResults, setShowResults] = useState(false)

  const handleInputChange = (field: keyof ReservationQueryData, value: string) => {
    setQueryData(prev => ({ ...prev, [field]: value }))
    if (error) setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!queryData.booker_phone.trim() || !queryData.password.trim()) {
      setError('휴대폰번호와 비밀번호를 모두 입력해주세요.')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(
        `/api/reservations?bookerPhone=${encodeURIComponent(queryData.booker_phone)}&password=${encodeURIComponent(queryData.password)}`
      )
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || '예약 조회에 실패했습니다.')
      }

      setReservations(result.data)
      setShowResults(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.')
      setReservations([])
      setShowResults(false)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    })
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    return `${hours}:${minutes}`
  }

  const getReservationStatus = (reservation: Reservation) => {
    const now = new Date()
    const reservationDate = new Date(`${reservation.reservation_date}T${reservation.start_time}`)
    const endDate = new Date(`${reservation.reservation_date}T${reservation.end_time}`)

    if (reservation.status === 'cancelled') {
      return { text: '취소됨', color: 'text-red-600' }
    }

    if (now < reservationDate) {
      return { text: '예정', color: 'text-blue-600' }
    } else if (now >= reservationDate && now <= endDate) {
      return { text: '진행중', color: 'text-green-600' }
    } else {
      return { text: '완료', color: 'text-gray-600' }
    }
  }

  const canCancelReservation = (reservation: Reservation) => {
    if (reservation.status === 'cancelled') return false
    
    const now = new Date()
    const reservationDate = new Date(`${reservation.reservation_date}T${reservation.start_time}`)
    
    return now < reservationDate // 미팅 시작 전까지만 취소 가능
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">내 예약 조회</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="booker_phone" className="block text-sm font-medium text-gray-700 mb-1">
            휴대폰번호
          </label>
          <input
            id="booker_phone"
            type="tel"
            value={queryData.booker_phone}
            onChange={(e) => handleInputChange('booker_phone', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="010-1234-5678"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            비밀번호
          </label>
          <input
            id="password"
            type="password"
            value={queryData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="예약 시 설정한 비밀번호"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`
            w-full py-2 px-4 rounded-md font-medium transition-colors
            ${loading
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
            }
          `}
        >
          {loading ? '조회 중...' : '예약 조회'}
        </button>
      </form>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {showResults && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">
            예약 내역 ({reservations.length}건)
          </h3>
          
          {reservations.length === 0 ? (
            <div className="text-center py-8 text-gray-600">
              등록된 예약이 없습니다.
            </div>
          ) : (
            <div className="space-y-3">
              {reservations.map((reservation) => {
                const status = getReservationStatus(reservation)
                const canCancel = canCancelReservation(reservation)
                
                return (
                  <div
                    key={reservation.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-gray-800">
                            {reservation.meeting_room?.name || '회의실 정보 없음'}
                          </h4>
                          <span className={`text-sm font-medium ${status.color}`}>
                            {status.text}
                          </span>
                        </div>
                        
                        <div className="space-y-1 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">날짜:</span> {formatDate(reservation.reservation_date)}
                          </div>
                          <div>
                            <span className="font-medium">시간:</span> {formatTime(reservation.start_time)} - {formatTime(reservation.end_time)}
                          </div>
                          <div>
                            <span className="font-medium">예약자:</span> {reservation.booker_name}
                          </div>
                          {reservation.meeting_room && (
                            <div>
                              <span className="font-medium">위치:</span> {reservation.meeting_room.location}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {canCancel && (
                        <div className="flex-shrink-0">
                          <ReservationCancellation
                            reservation={reservation}
                            onCancel={onCancelReservation}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
