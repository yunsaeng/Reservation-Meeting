-- 확장 기능 활성화 (GiST 인덱스용)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- RLS Policy 비활성화
ALTER DATABASE postgres SET row_security = off;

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
    attendee_count INTEGER DEFAULT 1 CHECK (attendee_count > 0),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    
    -- 인원 수 기반 제약조건은 애플리케이션 레벨에서 처리
    -- 데이터베이스 레벨에서는 중복 예약 방지 제약조건 제거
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

-- 테스트를 위한 더미데이터
INSERT INTO meeting_rooms (name, location, capacity) VALUES
('회의실 A', '3층 동쪽', 10),
('회의실 B', '3층 서쪽', 8),
('대회의실', '2층 중앙', 20),
('소회의실', '4층 북쪽', 4),
('프레젠테이션룸', '1층 로비', 15);

-- 예약 샘플 데이터 (오늘과 내일 날짜)
INSERT INTO reservations (meeting_room_id, reservation_date, start_time, end_time, booker_name, booker_phone, password, attendee_count) VALUES
(1, CURRENT_DATE, '09:00', '10:00', '김철수', '010-1234-5678', 'password123', 3),
(1, CURRENT_DATE, '14:00', '15:30', '이영희', '010-9876-5432', 'mypass456', 2),
(2, CURRENT_DATE, '10:30', '11:30', '박민수', '010-5555-1234', 'test789', 1),
(3, CURRENT_DATE + INTERVAL '1 day', '09:00', '11:00', '정수진', '010-7777-8888', 'meeting2024', 5),
(1, CURRENT_DATE + INTERVAL '1 day', '13:00', '14:00', '최영호', '010-3333-4444', 'room123', 1);
