export class ValidationService {
  /**
   * 휴대폰번호 형식 검증
   */
  static validatePhoneNumber(phone: string): { isValid: boolean; error?: string } {
    if (!phone) {
      return { isValid: false, error: '휴대폰번호를 입력해주세요.' }
    }

    // 한국 휴대폰번호 형식: 010-XXXX-XXXX
    const phoneRegex = /^010-\d{4}-\d{4}$/
    if (!phoneRegex.test(phone)) {
      return { isValid: false, error: '올바른 휴대폰번호 형식을 입력해주세요. (예: 010-1234-5678)' }
    }

    return { isValid: true }
  }

  /**
   * 비밀번호 강도 검증
   */
  static validatePassword(password: string): { isValid: boolean; error?: string } {
    if (!password) {
      return { isValid: false, error: '비밀번호를 입력해주세요.' }
    }

    if (password.length < 4) {
      return { isValid: false, error: '비밀번호는 최소 4자 이상이어야 합니다.' }
    }

    if (password.length > 20) {
      return { isValid: false, error: '비밀번호는 최대 20자까지 입력 가능합니다.' }
    }

    return { isValid: true }
  }

  /**
   * 예약자명 형식 검증
   */
  static validateBookerName(name: string): { isValid: boolean; error?: string } {
    if (!name) {
      return { isValid: false, error: '예약자명을 입력해주세요.' }
    }

    if (name.length < 2) {
      return { isValid: false, error: '예약자명은 최소 2자 이상이어야 합니다.' }
    }

    if (name.length > 50) {
      return { isValid: false, error: '예약자명은 최대 50자까지 입력 가능합니다.' }
    }

    // 특수문자 제한 (한글, 영문, 공백만 허용)
    const nameRegex = /^[가-힣a-zA-Z\s]+$/
    if (!nameRegex.test(name)) {
      return { isValid: false, error: '예약자명은 한글, 영문, 공백만 입력 가능합니다.' }
    }

    return { isValid: true }
  }

  /**
   * 시간대 유효성 검증
   */
  static validateTimeSlot(startTime: string, endTime: string, date: string): { isValid: boolean; error?: string } {
    if (!startTime || !endTime || !date) {
      return { isValid: false, error: '시간 정보가 올바르지 않습니다.' }
    }

    const start = new Date(`${date}T${startTime}`)
    const end = new Date(`${date}T${endTime}`)
    const now = new Date()

    // 과거 시간대 체크
    if (start < now) {
      return { isValid: false, error: '과거 시간대는 예약할 수 없습니다.' }
    }

    // 시작시간이 종료시간보다 늦은 경우
    if (start >= end) {
      return { isValid: false, error: '시작시간은 종료시간보다 빨라야 합니다.' }
    }

    // 최소 예약 시간 체크 (30분)
    const duration = end.getTime() - start.getTime()
    const minDuration = 30 * 60 * 1000 // 30분
    if (duration < minDuration) {
      return { isValid: false, error: '최소 예약 시간은 30분입니다.' }
    }

    // 최대 예약 시간 체크 (4시간)
    const maxDuration = 4 * 60 * 60 * 1000 // 4시간
    if (duration > maxDuration) {
      return { isValid: false, error: '최대 예약 시간은 4시간입니다.' }
    }

    return { isValid: true }
  }

  /**
   * 참석자 수 검증
   */
  static validateAttendeeCount(attendeeCount: number, maxCapacity: number): { isValid: boolean; error?: string } {
    if (!attendeeCount || attendeeCount < 1) {
      return { isValid: false, error: '참석자 수는 1명 이상이어야 합니다.' }
    }

    if (attendeeCount > maxCapacity) {
      return { isValid: false, error: `참석자 수는 회의실 수용인원(${maxCapacity}명)을 초과할 수 없습니다.` }
    }

    return { isValid: true }
  }

  /**
   * 예약 취소 가능 시간 검증
   */
  static validateCancellationTime(startTime: string, date: string): { isValid: boolean; error?: string } {
    const reservationStart = new Date(`${date}T${startTime}`)
    const now = new Date()

    // 미팅이 시작되기 전까지만 취소 가능
    if (now >= reservationStart) {
      return { isValid: false, error: '미팅이 시작된 후에는 취소할 수 없습니다.' }
    }

    return { isValid: true }
  }
}
