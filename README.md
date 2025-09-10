# 회의실 예약 시스템

간편하고 직관적인 회의실 예약 시스템입니다. 여러 회의실을 관리하고 인원 수 기반으로 동시 예약이 가능합니다.

🌐 **라이브 데모**: [https://reservation-meeting.vercel.app/](https://reservation-meeting.vercel.app/)

## 🚀 주요 기능

### 📋 회의실 관리
- **다양한 회의실**: 이름, 위치, 수용 인원이 다른 여러 회의실 지원
- **실시간 상태**: 각 회의실의 현재 예약 상황을 실시간으로 확인
- **모바일 최적화**: 스마트폰에서도 편리하게 사용 가능

### ⏰ 스마트 예약 시스템
- **시간대별 예약**: 30분 단위로 세분화된 시간대 선택
- **동시 예약 허용**: 같은 시간대에 여러 팀이 예약 가능 (인원 수 기반)
- **정확한 인원 계산**: 각 시간대별로 남은 인원을 정확히 표시

### 👥 예약 관리
- **간편한 예약**: 이름, 전화번호, 비밀번호만으로 빠른 예약
- **참석자 수 설정**: 회의 참석자 수를 입력하여 정확한 인원 관리
- **예약 조회**: 전화번호와 비밀번호로 내 예약 내역 확인
- **유연한 취소**: 회의 시작 전까지 언제든 취소 가능

## 🎯 사용 방법

### 1단계: 회의실 선택
- 메인 화면에서 원하는 회의실을 선택하세요
- 각 회의실의 위치와 수용 인원을 확인할 수 있습니다

### 2단계: 날짜 및 시간 선택
- 달력에서 예약하고 싶은 날짜를 선택하세요
- 선택한 회의실의 예약 가능한 시간대가 표시됩니다
- 각 시간대별로 남은 인원 수를 확인할 수 있습니다

### 3단계: 예약 정보 입력
- 예약자 이름, 전화번호, 비밀번호를 입력하세요
- 회의 참석자 수를 입력하세요 (회의실 수용 인원 이내)
- 예약 버튼을 클릭하여 예약을 완료하세요

### 4단계: 예약 관리
- "내 예약 조회" 메뉴에서 전화번호와 비밀번호로 예약 내역을 확인하세요
- 필요시 예약을 취소할 수 있습니다

## 💡 사용 팁

- **인원 수 기반 예약**: 같은 시간대에 여러 팀이 예약할 수 있으므로, 회의실이 가득 차지 않았더라도 예약이 가능합니다
- **시간대별 인원 확인**: 각 시간대 옆에 표시되는 숫자는 해당 시간대에 예약 가능한 남은 인원 수입니다
- **예약 취소**: 회의가 시작되기 전까지만 취소할 수 있습니다
- **비밀번호 관리**: 예약 조회 시 필요하므로 비밀번호를 기억해 두세요

## 🔧 기술 정보

- **프레임워크**: Next.js 15 (App Router)
- **언어**: TypeScript
- **스타일링**: Tailwind CSS
- **데이터베이스**: Supabase (PostgreSQL)
- **반응형**: 모바일/데스크톱 모두 지원

## 📞 지원

문제가 발생하거나 질문이 있으시면 이슈를 등록해 주세요.

---

## 싱글톤 프롬프트

아래 프롬프트를 복사하여 새로운 AI에게 전달하면 똑같은 시스템을 구현할 수 있습니다:

```
완전한 회의실 예약 시스템 구현 프롬프트 (최종 싱글톤)

다음 요구사항을 구현하기 위한 완전한 회의실 예약 시스템을 개발하세요.

핵심 요구사항
- 여러 회의실 중 선택할 수 있다
- 회의실은 이름/위치/수용가능인원을 가진다
- 회의실의 여러 시간대중 빈 시간대를 선택할 수 있다
- 예약 시 예약자 정보 및 비밀번호를 입력해야한다
- 예약자 휴대폰번호와 비밀번호를 통해, 내 예약건을 조회할 수 있다
- 중요: 같은 회의실의 같은 날짜 같은 시간에 다른 사용자로 예약이 가능하다 (인원 수 기반)
- 중요: 시간대별 정확한 인원 계산 (16:00-16:30 예약이 16:30-17:00에 영향을 주지 않음)

기술 스택 및 설정
- 프레임워크: Next.js 15 (App Router)
- 언어: TypeScript
- 스타일링: Tailwind CSS v3.4.0 (v4 사용 금지)
- 데이터베이스: Supabase (PostgreSQL)
- 환경변수: .env.local에 Supabase 키 설정
- 반응형: 모바일 환경에서도 한 화면에 잘 보이도록 구현

데이터베이스 스키마 (Supabase SQL Editor에서 실행)
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER DATABASE postgres SET row_security = off;
CREATE TABLE meeting_rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(200) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE reservations (
    id SERIAL PRIMARY KEY,
    meeting_room_id INTEGER NOT NULL REFERENCES meeting_rooms(id) ON DELETE CASCADE,
    reservation_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    booker_name VARCHAR(100) NOT NULL,
    booker_phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    attendee_count INTEGER DEFAULT 1 CHECK (attendee_count > 0),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';
CREATE TRIGGER update_meeting_rooms_updated_at 
    BEFORE UPDATE ON meeting_rooms 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reservations_updated_at 
    BEFORE UPDATE ON reservations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
INSERT INTO meeting_rooms (name, location, capacity) VALUES
('회의실 A', '3층 301호', 4),
('회의실 B', '3층 302호', 6),
('회의실 C', '4층 401호', 8),
('회의실 D', '4층 402호', 10),
('회의실 E', '5층 501호', 12);
INSERT INTO reservations (meeting_room_id, reservation_date, start_time, end_time, booker_name, booker_phone, password, attendee_count) VALUES
(1, '2025-09-10', '09:00', '10:00', '김철수', '010-1111-1111', '1234', 2),
(2, '2025-09-10', '10:30', '11:30', '이영희', '010-2222-2222', '1234', 3),
(3, '2025-09-10', '14:00', '15:00', '박민수', '010-3333-3333', '1234', 4),
(4, '2025-09-10', '16:00', '16:30', '정수진', '010-4444-4444', '1234', 2),
(5, '2025-09-10', '17:00', '18:00', '최현우', '010-5555-5555', '1234', 5);

핵심 비즈니스 로직
- 동시 예약 허용: 같은 시간대에 여러 사용자가 예약 가능 (인원 수 기반)
- 인원 수 검증: 예약 시 참석자 수가 회의실 수용인원을 초과하지 않도록 검증
- 정확한 시간대 인원 계산: 각 시간대별로 현재 사용 중인 인원과 남은 인원을 정확히 계산
- 예약 취소: 회의 시작 전까지만 취소 가능

파일 구조
/
├── .env.local                    # Supabase 환경변수
├── .gitignore                   # Git 무시 파일
├── package.json                 # 의존성 및 스크립트
├── next.config.js               # Next.js 설정
├── tailwind.config.js           # Tailwind CSS 설정
├── postcss.config.js            # PostCSS 설정
├── tsconfig.json                # TypeScript 설정
├── .eslintrc.json               # ESLint 설정
├── src/
│   ├── app/
│   │   ├── globals.css          # 전역 스타일
│   │   ├── layout.tsx           # 루트 레이아웃
│   │   ├── page.tsx             # 메인 페이지
│   │   └── api/
│   │       ├── meeting-rooms/route.ts
│   │       ├── time-slots/route.ts
│   │       ├── reservations/route.ts
│   │       └── reservations/[id]/route.ts
│   ├── components/
│   │   ├── MeetingRoomSelector.tsx
│   │   ├── TimeSlotSelector.tsx
│   │   ├── ReservationForm.tsx
│   │   ├── ReservationList.tsx
│   │   └── ReservationCancellation.tsx
│   ├── services/
│   │   ├── ValidationService.ts
│   │   ├── MeetingRoomService.ts
│   │   └── ReservationService.ts
│   ├── types/
│   │   └── index.ts
│   └── lib/
│       └── supabase.ts
└── supabase/
    └── migrations/
        └── 001_create_tables.sql

중요한 구현 세부사항

1. 정확한 시간 겹침 계산 (ReservationService.ts)
const timeToMinutes = (timeStr: string) => {
  const [hours, minutes] = timeStr.split(':').map(Number)
  return hours * 60 + minutes
}
const slotStart = timeToMinutes(startTime)
const slotEnd = timeToMinutes(endTime)
const reservationStart = timeToMinutes(reservation.start_time)
const reservationEnd = timeToMinutes(reservation.end_time)
return !(slotEnd <= reservationStart || slotStart >= reservationEnd)

2. 인원 수 기반 예약 (ReservationService.ts)
const totalUsedCapacity = overlappingReservations.reduce(
  (sum, reservation) => sum + reservation.attendee_count, 0
)
const availableCapacity = meetingRoom.capacity - totalUsedCapacity
if (formData.attendee_count > availableCapacity) {
  throw new Error('선택한 시간대에 예약 가능한 인원이 부족합니다.')
}

3. Next.js 15 호환 (API Routes)
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const reservationId = parseInt(id)
}

4. TypeScript 타입 오류 해결 (ReservationForm.tsx)
// 에러 상태 타입을 올바르게 정의
const [errors, setErrors] = useState<Partial<Record<keyof ReservationFormData, string>>>({})

const validateForm = (): boolean => {
  const newErrors: Partial<Record<keyof ReservationFormData, string>> = {}
  // ... validation logic
}

5. Tailwind CSS v3 설정
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

환경변수 설정 (.env.local)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

패키지 의존성 (package.json)
{
  "dependencies": {
    "next": "15.5.2",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@supabase/supabase-js": "^2.39.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "tailwindcss": "3.4.0",
    "postcss": "8.4.0",
    "autoprefixer": "10.4.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "15.5.2"
  }
}

실행 방법
1. Supabase 프로젝트 생성 및 위 SQL 스키마 실행
2. .env.local 파일에 Supabase 키 설정
3. npm install 실행
4. npm run dev 실행

핵심 검증 포인트
- 시간대별 정확한 인원 계산 (16:00-16:30 예약이 16:30-17:00에 영향 없음)
- 동시 예약 허용 (인원 수 기반)
- 예약 조회 및 취소 기능
- 모바일 반응형 디자인
- Next.js 15 호환성
- Tailwind CSS v3 사용
- TypeScript 타입 안전성 (에러 상태 타입 정의)
```