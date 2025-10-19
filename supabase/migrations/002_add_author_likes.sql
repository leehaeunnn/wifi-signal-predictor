-- Add author and likes columns to maps table
ALTER TABLE maps ADD COLUMN IF NOT EXISTS author VARCHAR(100) DEFAULT 'Anonymous';
ALTER TABLE maps ADD COLUMN IF NOT EXISTS likes INTEGER DEFAULT 0;

-- Create function to increment likes
CREATE OR REPLACE FUNCTION increment_likes(map_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE maps
  SET likes = likes + 1
  WHERE id = map_id;
END;
$$ LANGUAGE plpgsql;

-- Add index for likes (optional, for performance)
CREATE INDEX IF NOT EXISTS idx_maps_likes ON maps(likes DESC);
