import { createClient } from '@supabase/supabase-js';
import type { MapData } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const useSupabase = () => {
  const saveMap = async (mapData: MapData): Promise<string | null> => {
    if (!supabase) {
      console.warn('Supabase not configured');
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('maps')
        .insert({
          name: mapData.name,
          description: mapData.description,
          map_data: mapData,
        })
        .select()
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Error saving map:', error);
      return null;
    }
  };

  const loadMap = async (id: string): Promise<MapData | null> => {
    if (!supabase) {
      console.warn('Supabase not configured');
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('maps')
        .select('map_data')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data.map_data as MapData;
    } catch (error) {
      console.error('Error loading map:', error);
      return null;
    }
  };

  const createShareLink = async (mapId: string): Promise<string | null> => {
    if (!supabase) {
      console.warn('Supabase not configured');
      return null;
    }

    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

      const { data, error } = await supabase
        .from('shared_links')
        .insert({
          map_id: mapId,
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Error creating share link:', error);
      return null;
    }
  };

  const getMapFromShareLink = async (shareId: string): Promise<MapData | null> => {
    if (!supabase) {
      console.warn('Supabase not configured');
      return null;
    }

    try {
      const { data: linkData, error: linkError } = await supabase
        .from('shared_links')
        .select('map_id, expires_at')
        .eq('id', shareId)
        .single();

      if (linkError) throw linkError;

      // Check if link expired
      if (new Date(linkData.expires_at) < new Date()) {
        throw new Error('Share link has expired');
      }

      return loadMap(linkData.map_id);
    } catch (error) {
      console.error('Error loading shared map:', error);
      return null;
    }
  };

  const listMaps = async (): Promise<any[]> => {
    if (!supabase) {
      console.warn('Supabase not configured');
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('maps')
        .select('id, name, description, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error listing maps:', error);
      return [];
    }
  };

  return {
    saveMap,
    loadMap,
    createShareLink,
    getMapFromShareLink,
    listMaps,
  };
};
