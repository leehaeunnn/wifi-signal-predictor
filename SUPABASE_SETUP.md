# Supabase 데이터베이스 설정 가이드

## 1. Supabase 프로젝트 생성

1. [Supabase](https://supabase.com)에 접속하여 로그인
2. "New Project" 클릭
3. 프로젝트 이름, 데이터베이스 비밀번호 설정
4. 지역 선택 (가까운 지역 권장)
5. 프로젝트 생성 완료까지 대기 (약 2분)

## 2. 환경 변수 설정

1. Supabase 프로젝트 대시보드에서 Settings > API로 이동
2. 다음 값들을 복사:
   - `Project URL` (VITE_SUPABASE_URL)
   - `anon public` key (VITE_SUPABASE_ANON_KEY)

3. 프로젝트 루트에 `.env` 파일 생성:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## 3. 데이터베이스 마이그레이션 실행

### 방법 1: SQL Editor 사용 (권장)

1. Supabase 대시보드에서 SQL Editor로 이동
2. "New Query" 클릭
3. `supabase/migrations/001_create_tables.sql` 파일 내용을 복사하여 붙여넣기
4. "Run" 클릭하여 실행
5. `supabase/migrations/002_add_author_likes.sql` 파일 내용을 복사하여 붙여넣기
6. "Run" 클릭하여 실행

### 방법 2: Supabase CLI 사용

```bash
# Supabase CLI 설치 (한 번만 실행)
npm install -g supabase

# Supabase 프로젝트 연결
supabase link --project-ref your-project-ref

# 마이그레이션 실행
supabase db push
```

## 4. 테이블 확인

1. Supabase 대시보드에서 Table Editor로 이동
2. 다음 테이블들이 생성되었는지 확인:
   - `maps` (id, name, description, map_data, author, likes, created_at, updated_at)
   - `shared_links` (id, map_id, expires_at, created_at)

## 5. 기능 테스트

### 맵 저장 테스트
1. 애플리케이션 실행: `npm run dev`
2. 맵 제작 후 "저장하기" 버튼 클릭
3. 제작자 이름, 맵 제목, 설명 입력
4. "저장하기" 클릭
5. 성공 메시지 확인

### 맵 불러오기 테스트
1. 에디터에서 "불러오기" 버튼 클릭
2. 저장된 맵 목록 확인
3. 맵 선택 후 "불러오기" 클릭
4. 맵이 로드되고 분석 모드로 전환되는지 확인

### 좋아요 기능 테스트
1. 맵 갤러리에서 ❤️ 버튼 클릭
2. 좋아요 수가 증가하는지 확인

## 문제 해결

### "Supabase가 설정되지 않았습니다" 오류
- `.env` 파일이 프로젝트 루트에 있는지 확인
- 환경 변수 이름이 정확한지 확인 (VITE_ 접두사 필수)
- 개발 서버 재시작 (`Ctrl+C` 후 `npm run dev`)

### "column does not exist" 오류
- 마이그레이션 002_add_author_likes.sql이 실행되었는지 확인
- Supabase SQL Editor에서 직접 실행

### "function increment_likes does not exist" 오류
- 002_add_author_likes.sql 파일의 함수 생성 부분이 실행되었는지 확인

### RLS (Row Level Security) 오류
- 001_create_tables.sql의 Policy 설정이 제대로 실행되었는지 확인
- Supabase 대시보드 > Authentication > Policies에서 확인

## 추가 정보

- Supabase 무료 플랜: 500MB 데이터베이스, 1GB 파일 저장소
- 맵 공유 링크는 7일 후 자동 만료됩니다
- Row Level Security가 활성화되어 있지만, 현재는 모든 사용자가 모든 맵에 접근 가능합니다
  (필요시 인증 기능 추가 가능)
