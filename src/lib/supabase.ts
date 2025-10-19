import { createClient } from '@supabase/supabase-js';

// Supabase 프로젝트 URL과 anon key를 환경 변수에서 가져옵니다
// 실제 사용 시 .env 파일에 설정해야 합니다
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Supabase 클라이언트 - 설정이 없으면 null
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// 맵 데이터 타입 정의
export type SavedMap = {
  id: string;
  name: string;
  description: string;
  map_data: string; // JSON stringified MapData
  created_at: string;
  updated_at: string;
  author: string;
  thumbnail?: string; // 미리보기 이미지 (선택사항)
  likes: number;
};

// 맵 저장하기
export async function saveMap(name: string, description: string, mapData: any, author: string = 'Anonymous') {
  if (!supabase) {
    return { success: false, error: 'Supabase가 설정되지 않았습니다. .env 파일을 확인해주세요.' };
  }

  try {
    const { data, error } = await supabase
      .from('maps')
      .insert([
        {
          name,
          description,
          map_data: JSON.stringify(mapData),
          author,
          likes: 0,
        },
      ])
      .select();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error saving map:', error);
    return { success: false, error };
  }
}

// 모든 맵 불러오기
export async function getAllMaps() {
  if (!supabase) {
    return { success: false, error: 'Supabase가 설정되지 않았습니다. .env 파일을 확인해주세요.' };
  }

  try {
    const { data, error } = await supabase
      .from('maps')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching maps:', error);
    return { success: false, error };
  }
}

// 특정 맵 불러오기
export async function getMapById(id: string) {
  if (!supabase) {
    return { success: false, error: 'Supabase가 설정되지 않았습니다. .env 파일을 확인해주세요.' };
  }

  try {
    const { data, error } = await supabase
      .from('maps')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error fetching map:', error);
    return { success: false, error };
  }
}

// 맵 좋아요 증가
export async function likeMap(id: string) {
  if (!supabase) {
    return { success: false, error: 'Supabase가 설정되지 않았습니다. .env 파일을 확인해주세요.' };
  }

  try {
    const { data, error } = await supabase.rpc('increment_likes', { map_id: id });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error liking map:', error);
    return { success: false, error };
  }
}
