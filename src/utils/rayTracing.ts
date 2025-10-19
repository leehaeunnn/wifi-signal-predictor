import type { Point, Wall, WallMaterial } from '../types';
import { MATERIAL_PROPERTIES } from '../types';

/**
 * Calculate reflection loss using reflection coefficient
 * RL = -20*log10(|Γ|)
 * where Γ = (Z₂ - Z₁)/(Z₂ + Z₁)
 */
export function calculateReflectionLoss(wall: Wall, frequencyGHz: number): number {
  // 공기 임피던스 (자유공간)
  const Z1 = 377; // Ω
  
  // 벽 재료의 물질 특성
  const material = MATERIAL_PROPERTIES[wall.material];
  const epsilon_r = material.relativePermittivity;
  const sigma = material.conductivity;
  
  // 주파수 계산
  const omega = 2 * Math.PI * frequencyGHz * 1e9;
  const epsilon0 = 8.854e-12;
  
  // 복소 유전율 계산 (실수부만 사용)
  const epsilon_real = epsilon_r;
  const epsilon_imag = sigma / (omega * epsilon0);
  
  // 벽 재료 임피던스 계산 (단순화된 계산)
  const Z2 = 377 / Math.sqrt(epsilon_real);
  
  // 반사 계수 계산
  const gamma = (Z2 - Z1) / (Z2 + Z1);
  
  // 반사 손실 계산 (dB)
  const reflectionLoss = -20 * Math.log10(Math.abs(gamma));
  
  return reflectionLoss;
}

/**
 * Check if two line segments intersect
 */
export function lineSegmentsIntersect(
  p1: Point,
  p2: Point,
  p3: Point,
  p4: Point
): boolean {
  const intersection = getIntersectionPoint(p1, p2, p3, p4);
  return intersection !== null;
}

/**
 * Get intersection point between two line segments
 * Returns null if they don't intersect
 */
export function getIntersectionPoint(
  p1: Point,
  p2: Point,
  p3: Point,
  p4: Point
): Point | null {
  const x1 = p1.x;
  const y1 = p1.y;
  const x2 = p2.x;
  const y2 = p2.y;
  const x3 = p3.x;
  const y3 = p3.y;
  const x4 = p4.x;
  const y4 = p4.y;

  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);

  if (Math.abs(denom) < 0.0001) {
    return null; // Lines are parallel
  }

  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return {
      x: x1 + t * (x2 - x1),
      y: y1 + t * (y2 - y1),
    };
  }

  return null;
}

/**
 * Calculate reflection point on a wall
 */
export function getReflectionPoint(
  source: Point,
  target: Point,
  wall: Wall
): Point | null {
  // Calculate wall normal
  const wallDx = wall.end.x - wall.start.x;
  const wallDy = wall.end.y - wall.start.y;
  const wallLength = Math.sqrt(wallDx * wallDx + wallDy * wallDy);

  if (wallLength === 0) return null;

  // Normalized wall direction
  const wallNormX = wallDx / wallLength;
  const wallNormY = wallDy / wallLength;

  // Wall normal (perpendicular)
  const normalX = -wallNormY;
  const normalY = wallNormX;

  // Reflect target point across wall
  const toTargetX = target.x - wall.start.x;
  const toTargetY = target.y - wall.start.y;

  const distToWall = toTargetX * normalX + toTargetY * normalY;
  const reflectedX = target.x - 2 * distToWall * normalX;
  const reflectedY = target.y - 2 * distToWall * normalY;

  // Find intersection of source-to-reflected with wall
  const intersection = getIntersectionPoint(
    source,
    { x: reflectedX, y: reflectedY },
    wall.start,
    wall.end
  );

  return intersection;
}

/**
 * Calculate reflected path signal strength
 */
export function calculateReflectedPath(
  source: Point,
  target: Point,
  reflectionWall: Wall,
  frequencyGHz: number
): { strength: number; path: Point[] } | null {
  const reflectionPoint = getReflectionPoint(source, target, reflectionWall);

  if (!reflectionPoint) {
    return null;
  }

  // Calculate total path length
  const dist1 = Math.sqrt(
    Math.pow(reflectionPoint.x - source.x, 2) +
    Math.pow(reflectionPoint.y - source.y, 2)
  );
  const dist2 = Math.sqrt(
    Math.pow(target.x - reflectionPoint.x, 2) +
    Math.pow(target.y - reflectionPoint.y, 2)
  );

  const totalDistance = (dist1 + dist2) / 20; // Convert pixels to meters

  // Calculate path loss for reflected path (with reflection loss)
  // FSPL = 20*log10(distance_km) + 20*log10(frequency_GHz) + 92.45
  const distanceKm = totalDistance / 1000; // 미터를 킬로미터로 변환
  const fspl = 20 * Math.log10(distanceKm) + 20 * Math.log10(frequencyGHz) + 92.45;
  
  // 반사 손실 계산 (RL = -20*log10(|Γ|))
  const reflectionLoss = calculateReflectionLoss(reflectionWall, frequencyGHz);

  return {
    strength: -(fspl + reflectionLoss),
    path: [source, reflectionPoint, target],
  };
}
/**
 * Find all potential reflection walls for a source-target pair
 */
export function findReflectionWalls(
  source: Point,
  target: Point,
  walls: Wall[]
): Wall[] {
  const potentialWalls: Wall[] = [];

  for (const wall of walls) {
    // Simple heuristic: wall should be "between" source and target
    const wallMidX = (wall.start.x + wall.end.x) / 2;
    const wallMidY = (wall.start.y + wall.end.y) / 2;

    const minX = Math.min(source.x, target.x);
    const maxX = Math.max(source.x, target.x);
    const minY = Math.min(source.y, target.y);
    const maxY = Math.max(source.y, target.y);

    // Add some margin
    const margin = 100;
    if (
      wallMidX >= minX - margin &&
      wallMidX <= maxX + margin &&
      wallMidY >= minY - margin &&
      wallMidY <= maxY + margin
    ) {
      potentialWalls.push(wall);
    }
  }

  return potentialWalls;
}

/**
 * Calculate total signal including reflections (simplified)
 */
export function calculateSignalWithReflections(
  source: Point,
  target: Point,
  walls: Wall[],
  directStrength: number,
  frequencyGHz: number
): number {
  // Get potential reflection walls
  const reflectionWalls = findReflectionWalls(source, target, walls);

  // Calculate top 2 reflected paths
  const reflections: number[] = [];

  for (const wall of reflectionWalls.slice(0, 2)) {
    const reflected = calculateReflectedPath(source, target, wall, frequencyGHz);
    if (reflected) {
      reflections.push(reflected.strength);
    }
  }

  // Combine direct and reflected signals (power addition)
  let totalPower = Math.pow(10, directStrength / 10);

  for (const reflectedStrength of reflections) {
    totalPower += Math.pow(10, reflectedStrength / 10) * 0.3; // Weighted reflection
  }

  return 10 * Math.log10(totalPower);
}
