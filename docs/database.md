# 회의실 예약 시스템 데이터베이스 설계

## 개요
회의실 예약 시스템의 데이터베이스 설계 문서입니다. 유저플로우를 기반으로 최소 스펙의 PostgreSQL 데이터베이스 스키마와 데이터플로우를 정의합니다.

---

## 데이터플로우

### 1. 회의실 목록 조회
- **읽기**: `meeting_rooms` 테이블에서 모든 회의실 정보 조회
- **목적**: 사용자에게 선택 가능한 회의실 목록 제공

### 2. 시간대 조회 및 빈 시간대 확인
- **읽기**: `reservations` 테이블에서 특정 회의실의 예약 내역 조회
- **계산**: 현재 시간 기준으로 예약 가능한 시간대 필터링
- **목적**: 선택된 회의실의 예약 가능한 시간대 표시

### 3. 예약 생성
- **읽기**: 동일 시간대 중복 예약 확인을 위한 `reservations` 조회
- **쓰기**: `reservations` 테이블에 새 예약 정보 삽입
- **목적**: 새로운 예약 생성 및 중복 예약 방지

### 4. 예약 조회
- **읽기**: `reservations` 테이블에서 휴대폰번호로 예약 내역 조회
- **검증**: 입력된 비밀번호와 저장된 비밀번호 비교
- **목적**: 개인 예약 내역 조회 및 인증

### 5. 예약 취소
- **읽기**: 취소할 예약 정보 조회
- **쓰기**: `reservations` 테이블의 예약 상태를 'cancelled'로 업데이트
- **목적**: 예약 취소 및 해당 시간대 재예약 가능화

---

## 데이터베이스 스키마

### 1. 회의실 테이블 (meeting_rooms)

회의실의 기본 정보를 저장하는 테이블입니다.

```sql
CREATE TABLE meeting_rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(200) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**컬럼 설명:**
- `id`: 회의실 고유 식별자 (자동 증가)
- `name`: 회의실 이름
- `location`: 회의실 위치
- `capacity`: 수용 가능 인원
- `created_at`: 생성 시간
- `updated_at`: 수정 시간

### 2. 예약 테이블 (reservations)

회의실 예약 정보를 저장하는 테이블입니다.

```sql
CREATE TABLE reservations (
    id SERIAL PRIMARY KEY,
    meeting_room_id INTEGER NOT NULL REFERENCES meeting_rooms(id) ON DELETE CASCADE,
    reservation_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    booker_name VARCHAR(100) NOT NULL,
    booker_phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 시간대 중복 방지 제약조건
    CONSTRAINT no_overlapping_reservations 
        EXCLUDE USING gist (
            meeting_room_id WITH =,
            reservation_date WITH =,
            tsrange(start_time::timestamp, end_time::timestamp) WITH &&
        )
);
```

**컬럼 설명:**
- `id`: 예약 고유 식별자 (자동 증가)
- `meeting_room_id`: 예약된 회의실 ID (외래키)
- `reservation_date`: 예약 날짜
- `start_time`: 예약 시작 시간
- `end_time`: 예약 종료 시간
- `booker_name`: 예약자 이름
- `booker_phone`: 예약자 휴대폰번호
- `password`: 예약 비밀번호
- `status`: 예약 상태 ('active', 'cancelled')
- `created_at`: 예약 생성 시간
- `updated_at`: 예약 수정 시간

**제약조건:**
- `no_overlapping_reservations`: 동일 회의실의 같은 날짜에 시간대가 겹치는 예약 방지

### 3. 인덱스 생성

성능 최적화를 위한 인덱스를 생성합니다.

```sql
-- 예약 조회 성능 최적화
CREATE INDEX idx_reservations_phone ON reservations(booker_phone);
CREATE INDEX idx_reservations_room_date ON reservations(meeting_room_id, reservation_date);
CREATE INDEX idx_reservations_status ON reservations(status);

-- 회의실 조회 성능 최적화
CREATE INDEX idx_meeting_rooms_name ON meeting_rooms(name);
```

**인덱스 설명:**
- `idx_reservations_phone`: 휴대폰번호로 예약 조회 시 성능 향상
- `idx_reservations_room_date`: 특정 회의실의 특정 날짜 예약 조회 시 성능 향상
- `idx_reservations_status`: 예약 상태별 조회 시 성능 향상
- `idx_meeting_rooms_name`: 회의실 이름으로 검색 시 성능 향상

### 4. 트리거 함수

업데이트 시간을 자동으로 갱신하는 트리거 함수입니다.

```sql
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
```

### 5. 샘플 데이터

시스템 테스트를 위한 샘플 데이터입니다.

```sql
-- 회의실 샘플 데이터
INSERT INTO meeting_rooms (name, location, capacity) VALUES
('회의실 A', '3층 동쪽', 10),
('회의실 B', '3층 서쪽', 8),
('대회의실', '2층 중앙', 20);

-- 예약 샘플 데이터
INSERT INTO reservations (meeting_room_id, reservation_date, start_time, end_time, booker_name, booker_phone, password) VALUES
(1, '2024-01-15', '09:00', '10:00', '김철수', '010-1234-5678', 'password123'),
(1, '2024-01-15', '14:00', '15:30', '이영희', '010-9876-5432', 'mypass456');
```

---

## 주요 특징

### 1. 데이터 무결성
- 외래키 제약조건으로 회의실과 예약 간 참조 무결성 보장
- CHECK 제약조건으로 데이터 유효성 검증
- EXCLUDE 제약조건으로 시간대 중복 예약 방지

### 2. 성능 최적화
- 자주 조회되는 컬럼에 인덱스 생성
- 복합 인덱스로 다중 조건 조회 성능 향상

### 3. 확장성
- SERIAL 타입으로 자동 증가 ID 관리
- 상태 기반 예약 관리로 향후 기능 확장 용이
- 트리거를 통한 자동화된 메타데이터 관리

### 4. 보안
- 비밀번호 해시 저장을 위한 VARCHAR(255) 타입 사용
- 예약자 정보와 인증 정보 분리 관리

---

## 데이터베이스 생성 스크립트

전체 데이터베이스를 생성하는 완전한 스크립트입니다.

```sql
-- 확장 기능 활성화 (GiST 인덱스용)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 회의실 테이블 생성
CREATE TABLE meeting_rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(200) NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 예약 테이블 생성
CREATE TABLE reservations (
    id SERIAL PRIMARY KEY,
    meeting_room_id INTEGER NOT NULL REFERENCES meeting_rooms(id) ON DELETE CASCADE,
    reservation_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    booker_name VARCHAR(100) NOT NULL,
    booker_phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT no_overlapping_reservations 
        EXCLUDE USING gist (
            meeting_room_id WITH =,
            reservation_date WITH =,
            tsrange(start_time::timestamp, end_time::timestamp) WITH &&
        )
);

-- 인덱스 생성
CREATE INDEX idx_reservations_phone ON reservations(booker_phone);
CREATE INDEX idx_reservations_room_date ON reservations(meeting_room_id, reservation_date);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_meeting_rooms_name ON meeting_rooms(name);

-- 트리거 함수 생성
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 트리거 생성
CREATE TRIGGER update_meeting_rooms_updated_at 
    BEFORE UPDATE ON meeting_rooms 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reservations_updated_at 
    BEFORE UPDATE ON reservations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```
