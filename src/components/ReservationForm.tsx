'use client'

import { useState } from 'react'
import { MeetingRoom, TimeSlot, ReservationFormData } from '@/types'

interface ReservationFormProps {
  meetingRoom: MeetingRoom
  timeSlot: TimeSlot
  onSubmit: (formData: ReservationFormData) => Promise<void>
  loading?: boolean
}

export default function ReservationForm({ meetingRoom, timeSlot, onSubmit, loading }: ReservationFormProps) {
  const [formData, setFormData] = useState<ReservationFormData>({
    booker_name: '',
    booker_phone: '',
    password: '',
    attendee_count: 1
  })
  const [errors, setErrors] = useState<Partial<Record<keyof ReservationFormData, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInputChange = (field: keyof ReservationFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ReservationFormData, string>> = {}

    if (!formData.booker_name.trim()) {
      newErrors.booker_name = '예약자명을 입력해주세요.'
    } else if (formData.booker_name.trim().length < 2) {
      newErrors.booker_name = '예약자명은 최소 2자 이상이어야 합니다.'
    }

    if (!formData.booker_phone.trim()) {
      newErrors.booker_phone = '휴대폰번호를 입력해주세요.'
    } else if (!/^010-\d{4}-\d{4}$/.test(formData.booker_phone)) {
      newErrors.booker_phone = '올바른 휴대폰번호 형식을 입력해주세요. (예: 010-1234-5678)'
    }

    if (!formData.password.trim()) {
      newErrors.password = '비밀번호를 입력해주세요.'
    } else if (formData.password.length < 4) {
      newErrors.password = '비밀번호는 최소 4자 이상이어야 합니다.'
    }

    if (!formData.attendee_count || formData.attendee_count < 1) {
      newErrors.attendee_count = '참석자 수는 1명 이상이어야 합니다.'
    } else if (formData.attendee_count > meetingRoom.capacity) {
      newErrors.attendee_count = `참석자 수는 회의실 수용인원(${meetingRoom.capacity}명)을 초과할 수 없습니다.`
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(formData)
      // Reset form after successful submission
      setFormData({
        booker_name: '',
        booker_phone: '',
        password: '',
        attendee_count: 1
      })
    } catch (error) {
      // Error handling is done in parent component
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    return `${hours}:${minutes}`
  }

  return (
    <div className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">예약 정보</h3>
        <div className="space-y-1 text-sm text-gray-600">
          <div><span className="font-medium">회의실:</span> {meetingRoom.name}</div>
          <div><span className="font-medium">위치:</span> {meetingRoom.location}</div>
          <div><span className="font-medium">수용인원:</span> {meetingRoom.capacity}명</div>
          <div><span className="font-medium">시간:</span> {formatTime(timeSlot.start_time)} - {formatTime(timeSlot.end_time)}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="booker_name" className="block text-sm font-medium text-gray-700 mb-1">
            예약자명 *
          </label>
          <input
            id="booker_name"
            type="text"
            value={formData.booker_name}
            onChange={(e) => handleInputChange('booker_name', e.target.value)}
            className={`
              w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500
              ${errors.booker_name ? 'border-red-500' : 'border-gray-300'}
            `}
            placeholder="예약자명을 입력하세요"
            disabled={isSubmitting}
          />
          {errors.booker_name && (
            <p className="mt-1 text-sm text-red-600">{errors.booker_name}</p>
          )}
        </div>

        <div>
          <label htmlFor="booker_phone" className="block text-sm font-medium text-gray-700 mb-1">
            휴대폰번호 *
          </label>
          <input
            id="booker_phone"
            type="tel"
            value={formData.booker_phone}
            onChange={(e) => handleInputChange('booker_phone', e.target.value)}
            className={`
              w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500
              ${errors.booker_phone ? 'border-red-500' : 'border-gray-300'}
            `}
            placeholder="010-1234-5678"
            disabled={isSubmitting}
          />
          {errors.booker_phone && (
            <p className="mt-1 text-sm text-red-600">{errors.booker_phone}</p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            비밀번호 *
          </label>
          <input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            className={`
              w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500
              ${errors.password ? 'border-red-500' : 'border-gray-300'}
            `}
            placeholder="예약 조회용 비밀번호"
            disabled={isSubmitting}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-red-600">{errors.password}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            예약 조회 시 사용할 비밀번호입니다. (4자 이상)
          </p>
        </div>

        <div>
          <label htmlFor="attendee_count" className="block text-sm font-medium text-gray-700 mb-1">
            참석자 수 *
          </label>
          <input
            id="attendee_count"
            type="number"
            min="1"
            max={meetingRoom.capacity}
            value={formData.attendee_count}
            onChange={(e) => handleInputChange('attendee_count', parseInt(e.target.value) || 1)}
            className={`
              w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500
              ${errors.attendee_count ? 'border-red-500' : 'border-gray-300'}
            `}
            placeholder="참석자 수"
            disabled={isSubmitting}
          />
          {errors.attendee_count && (
            <p className="mt-1 text-sm text-red-600">{errors.attendee_count}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            최대 {meetingRoom.capacity}명까지 예약 가능합니다.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`
            w-full py-2 px-4 rounded-md font-medium transition-colors
            ${isSubmitting
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
            }
          `}
        >
          {isSubmitting ? '예약 중...' : '예약하기'}
        </button>
      </form>
    </div>
  )
}
