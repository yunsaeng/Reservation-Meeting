'use client'

import { useState } from 'react'
import { Reservation } from '@/types'

interface ReservationCancellationProps {
  reservation: Reservation
  onCancel: (reservationId: number) => Promise<void>
}

export default function ReservationCancellation({ reservation, onCancel }: ReservationCancellationProps) {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)

  const handleCancelClick = () => {
    setShowConfirmDialog(true)
  }

  const handleConfirmCancel = async () => {
    try {
      setIsCancelling(true)
      await onCancel(reservation.id)
      setShowConfirmDialog(false)
    } catch (error) {
      // Error handling is done in parent component
    } finally {
      setIsCancelling(false)
    }
  }

  const handleCancelDialog = () => {
    setShowConfirmDialog(false)
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    return `${hours}:${minutes}`
  }

  return (
    <>
      <button
        onClick={handleCancelClick}
        disabled={isCancelling}
        className={`
          px-3 py-1 text-sm rounded-md font-medium transition-colors
          ${isCancelling
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-red-600 text-white hover:bg-red-700'
          }
        `}
      >
        {isCancelling ? '취소 중...' : '예약 취소'}
      </button>

      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              예약 취소 확인
            </h3>
            
            <div className="space-y-2 text-sm text-gray-600 mb-6">
              <div>
                <span className="font-medium">회의실:</span> {reservation.meeting_room?.name}
              </div>
              <div>
                <span className="font-medium">날짜:</span> {new Date(reservation.reservation_date).toLocaleDateString('ko-KR')}
              </div>
              <div>
                <span className="font-medium">시간:</span> {formatTime(reservation.start_time)} - {formatTime(reservation.end_time)}
              </div>
              <div>
                <span className="font-medium">예약자:</span> {reservation.booker_name}
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-6">
              <p className="text-sm text-yellow-800">
                ⚠️ 예약을 취소하시겠습니까? 취소된 예약은 복구할 수 없습니다.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCancelDialog}
                disabled={isCancelling}
                className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                아니오
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className={`
                  flex-1 py-2 px-4 rounded-md font-medium transition-colors
                  ${isCancelling
                    ? 'bg-gray-400 text-white cursor-not-allowed'
                    : 'bg-red-600 text-white hover:bg-red-700'
                  }
                `}
              >
                {isCancelling ? '취소 중...' : '예, 취소합니다'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
