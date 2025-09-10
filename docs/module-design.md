# 회의실 예약 시스템 모듈화 설계 (Supabase 환경 포함)

## 개요

### Presentation Layer (UI Components)
- **MeetingRoomSelector**: `/src/components/MeetingRoomSelector.tsx` - 회의실 목록 조회 및 선택 UI
- **TimeSlotSelector**: `/src/components/TimeSlotSelector.tsx` - 빈 시간대 조회 및 선택 UI  
- **ReservationForm**: `/src/components/ReservationForm.tsx` - 예약자 정보 입력 및 예약 생성 UI
- **ReservationList**: `/src/components/ReservationList.tsx` - 예약 조회 및 표시 UI
- **ReservationCancellation**: `/src/components/ReservationCancellation.tsx` - 예약 취소 UI

### Business Logic Layer (Services)
- **MeetingRoomService**: `/src/services/MeetingRoomService.ts` - 회의실 관련 비즈니스 로직
- **ReservationService**: `/src/services/ReservationService.ts` - 예약 관련 비즈니스 로직
- **ValidationService**: `/src/services/ValidationService.ts` - 입력값 검증 로직
- **SupabaseClient**: `/src/lib/supabase.ts` - Supabase 클라이언트 초기화 및 설정

### Data Layer (API Routes)
- **MeetingRooms API**: `/src/app/api/meeting-rooms/route.ts` - 회의실 목록 조회 API
- **TimeSlots API**: `/src/app/api/time-slots/route.ts` - 시간대 조회 API
- **Reservations API**: `/src/app/api/reservations/route.ts` - 예약 CRUD API

### Database Layer
- **Supabase Migration**: `/supabase/migrations/001_create_tables.sql` - 데이터베이스 스키마 및 더미데이터
- **Environment Configuration**: `/.env.local` - Supabase API 키 및 설정

## Diagram

```mermaid
graph TD
    A[MeetingRoomSelector] -->|회의실 선택| B[TimeSlotSelector]
    B -->|시간대 선택| C[ReservationForm]
    C -->|예약 생성| D[Reservations API]
    E[ReservationList] -->|예약 조회| D
    F[ReservationCancellation] -->|예약 취소| D
    
    D -->|비즈니스 로직| G[ReservationService]
    D -->|회의실 조회| H[MeetingRooms API]
    H -->|비즈니스 로직| I[MeetingRoomService]
    D -->|시간대 조회| J[TimeSlots API]
    J -->|비즈니스 로직| G
    
    G -->|데이터 검증| K[ValidationService]
    G -->|데이터베이스 연결| L[SupabaseClient]
    I -->|데이터베이스 연결| L
    L -->|환경 변수| M[.env.local]
    L -->|데이터 저장/조회| N[Supabase Database]
    
    O[Supabase Migration] -->|스키마 생성| N
    
    style A fill:#e1f5fe
    style B fill:#e1f5fe
    style C fill:#e1f5fe
    style E fill:#e1f5fe
    style F fill:#e1f5fe
    style G fill:#f3e5f5
    style I fill:#f3e5f5
    style K fill:#f3e5f5
    style D fill:#fff3e0
    style H fill:#fff3e0
    style J fill:#fff3e0
    style L fill:#e8f5e8
    style M fill:#fff8e1
    style N fill:#e8f5e8
    style O fill:#e8f5e8
```

## Implementation Plan

### MeetingRoomSelector (Presentation)
**기능**: 회의실 목록 조회 및 선택 UI 제공
**구현 계획**:
- `useState`로 선택된 회의실 상태 관리
- `useEffect`로 컴포넌트 마운트 시 회의실 목록 API 호출
- 반응형 그리드 레이아웃으로 회의실 카드 표시
- 각 카드에 회의실명, 위치, 수용인원 표시
- 선택 시 하이라이트 및 다음 단계로 진행

**QA 시트**:
- [ ] 회의실 목록이 정상적으로 로드되는가?
- [ ] 회의실 정보(이름, 위치, 수용인원)가 정확히 표시되는가?
- [ ] 회의실 선택 시 시각적 피드백이 제공되는가?
- [ ] 모바일에서도 카드가 적절히 배치되는가?
- [ ] 네트워크 오류 시 에러 메시지가 표시되는가?
- [ ] 로딩 상태가 적절히 표시되는가?

### TimeSlotSelector (Presentation)
**기능**: 선택된 회의실의 예약 가능한 시간대 조회 및 선택 UI 제공
**구현 계획**:
- 선택된 회의실 ID를 props로 받아 시간대 조회 API 호출
- 시간대별 예약 상태(예약가능/예약됨) 표시
- 과거 시간대는 비활성화 처리
- 시간대 선택 시 다음 단계로 진행

**QA 시트**:
- [ ] 선택된 회의실의 시간대가 정확히 표시되는가?
- [ ] 예약된 시간대와 빈 시간대가 구분되어 표시되는가?
- [ ] 과거 시간대가 비활성화되어 있는가?
- [ ] 시간대 선택 시 시각적 피드백이 제공되는가?
- [ ] 모든 시간대가 예약된 경우 적절한 안내가 표시되는가?
- [ ] 모바일에서도 시간대 선택이 편리한가?

### ReservationForm (Presentation)
**기능**: 예약자 정보 입력 및 예약 생성 UI 제공
**구현 계획**:
- 예약자명, 휴대폰번호, 비밀번호 입력 필드
- 실시간 입력값 유효성 검사
- 폼 제출 시 예약 생성 API 호출
- 성공/실패 피드백 및 예약 완료 정보 표시

**QA 시트**:
- [ ] 모든 필수 입력 필드가 정상적으로 작동하는가?
- [ ] 휴대폰번호 형식 검증이 정확히 작동하는가?
- [ ] 비밀번호 입력 시 보안이 유지되는가?
- [ ] 입력값 유효성 검사가 실시간으로 작동하는가?
- [ ] 예약 성공 시 확인 메시지와 예약 정보가 표시되는가?
- [ ] 예약 실패 시 적절한 에러 메시지가 표시되는가?
- [ ] 모바일에서도 입력이 편리한가?

### ReservationList (Presentation)
**기능**: 휴대폰번호와 비밀번호로 예약 내역 조회 및 표시 UI 제공
**구현 계획**:
- 휴대폰번호와 비밀번호 입력 폼
- 조회 시 예약 내역 API 호출
- 예약 내역을 시간순으로 정렬하여 표시
- 각 예약의 상태(예정/진행중/완료/취소됨) 표시
- 취소 가능한 예약에 취소 버튼 제공

**QA 시트**:
- [ ] 휴대폰번호와 비밀번호 입력이 정상적으로 작동하는가?
- [ ] 인증 실패 시 적절한 에러 메시지가 표시되는가?
- [ ] 예약 내역이 시간순으로 정렬되어 표시되는가?
- [ ] 예약 상태가 정확히 표시되는가?
- [ ] 취소 가능한 예약에만 취소 버튼이 표시되는가?
- [ ] 예약이 없는 경우 적절한 안내가 표시되는가?
- [ ] 모바일에서도 예약 내역이 잘 보이는가?

### ReservationCancellation (Presentation)
**기능**: 예약 취소 확인 및 처리 UI 제공
**구현 계획**:
- 취소 확인 다이얼로그 표시
- 취소 사유 선택 옵션 제공
- 취소 처리 후 상태 업데이트 및 피드백

**QA 시트**:
- [ ] 취소 확인 다이얼로그가 적절히 표시되는가?
- [ ] 취소 사유 선택이 정상적으로 작동하는가?
- [ ] 취소 완료 후 상태가 즉시 업데이트되는가?
- [ ] 취소 불가능한 예약에 대한 적절한 안내가 제공되는가?
- [ ] 모바일에서도 취소 프로세스가 편리한가?

### SupabaseClient (Infrastructure)
**기능**: Supabase 클라이언트 초기화 및 환경 설정 관리
**구현 계획**:
- `.env.local`에서 Supabase URL과 API 키 읽기
- `@supabase/supabase-js`를 사용한 클라이언트 초기화
- 환경별 설정 분리 (개발/프로덕션)
- 연결 상태 모니터링 및 에러 핸들링

**Unit Tests**:
- [ ] 환경 변수가 올바르게 로드되는가?
- [ ] Supabase 클라이언트가 정상적으로 초기화되는가?
- [ ] 연결 실패 시 적절한 에러 처리가 이루어지는가?
- [ ] 환경별 설정이 정확히 적용되는가?

### ReservationService (Business Logic)
**기능**: 예약 관련 비즈니스 로직 처리
**구현 계획**:
- Supabase 클라이언트를 통한 데이터베이스 연동
- 예약 생성 시 중복 예약 방지 로직
- 예약 조회 시 인증 및 권한 검증
- 예약 취소 시 취소 가능 시간 검증
- 예약 상태 관리 및 업데이트

**Unit Tests**:
- [ ] 예약 생성 시 중복 예약이 방지되는가?
- [ ] 예약 조회 시 올바른 인증이 요구되는가?
- [ ] 예약 취소 시 취소 가능 시간이 정확히 검증되는가?
- [ ] 예약 상태 업데이트가 정확히 처리되는가?
- [ ] 잘못된 입력값에 대한 예외 처리가 적절한가?
- [ ] Supabase 연결 오류 시 적절한 에러 처리가 이루어지는가?

### MeetingRoomService (Business Logic)
**기능**: 회의실 관련 비즈니스 로직 처리
**구현 계획**:
- Supabase를 통한 회의실 목록 조회 및 캐싱
- 회의실 정보 유효성 검증
- 회의실별 예약 현황 계산

**Unit Tests**:
- [ ] 회의실 목록이 정확히 조회되는가?
- [ ] 회의실 정보가 유효성 검증을 통과하는가?
- [ ] 회의실별 예약 현황이 정확히 계산되는가?
- [ ] Supabase 연결 오류 시 적절한 예외 처리가 이루어지는가?

### ValidationService (Business Logic)
**기능**: 입력값 검증 로직 처리
**구현 계획**:
- 휴대폰번호 형식 검증
- 비밀번호 강도 검증
- 예약자명 형식 검증
- 시간대 유효성 검증

**Unit Tests**:
- [ ] 휴대폰번호 형식 검증이 정확히 작동하는가?
- [ ] 비밀번호 강도 검증이 적절히 작동하는가?
- [ ] 예약자명 형식 검증이 정확히 작동하는가?
- [ ] 시간대 유효성 검증이 정확히 작동하는가?
- [ ] 잘못된 입력값에 대한 적절한 에러 메시지가 반환되는가?

### Environment Configuration
**기능**: Supabase 환경 변수 설정 및 관리
**구현 계획**:
- `.env.local` 파일에 Supabase URL과 API 키 설정
- 환경별 설정 분리 (개발/프로덕션)
- 보안을 위한 환경 변수 검증

**구현 내용**:
```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**QA 시트**:
- [ ] 환경 변수가 올바르게 설정되어 있는가?
- [ ] Supabase 연결이 정상적으로 이루어지는가?
- [ ] 환경별 설정이 정확히 분리되어 있는가?
- [ ] 보안이 적절히 유지되는가?
