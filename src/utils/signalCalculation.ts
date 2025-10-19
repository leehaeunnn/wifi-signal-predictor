import type {
  MapObject,
  Router,
  Wall,
  Point,
  SimulationParams,
  MaterialProperties,
} from '../types';
import {
  MATERIAL_ATTENUATION,
  DOOR_ATTENUATION,
  OBJECT_ATTENUATION,
  MATERIAL_PROPERTIES,
  DOOR_PROPERTIES,
  OBJECT_PROPERTIES,
} from '../types';
import { lineSegmentsIntersect, calculateSignalWithReflections } from './rayTracing';

/**
 * Calculate Free Space Path Loss (FSPL)
 * FSPL = 20*log10(distance_km) + 20*log10(frequency_MHz) - 27.55
 * 또는 FSPL = 20*log10(distance_km) + 20*log10(frequency_GHz) + 92.45
 */
export function calculateFSPL(distanceMeters: number, frequencyGHz: number): number {
  if (distanceMeters <= 0) return 0;

  const distanceKm = distanceMeters / 1000;
  const fspl = 20 * Math.log10(distanceKm) + 20 * Math.log10(frequencyGHz) + 92.45;

  return fspl;
}

/**
 * Calculate distance between two points
 */
export function distance(p1: Point, p2: Point): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculate transmission loss through material using transmission coefficient
 * T = 4 × √(εᵣ) / (√(εᵣ) + 1)²
 * Transmission Loss = -10 × log₁₀(T)
 * 
 * @param material - Material properties
 * @param frequencyGHz - Frequency in GHz
 * @returns Transmission loss in dB
 */
export function calculateTransmissionLoss(material: MaterialProperties, frequencyGHz: number): number {
  const { relativePermittivity } = material;
  
  // 투과 계수 계산
  const sqrtEpsilon = Math.sqrt(relativePermittivity);
  const transmissionCoefficient = (4 * sqrtEpsilon) / Math.pow(sqrtEpsilon + 1, 2);
  
  // 투과 손실 계산 (dB)
  const transmissionLoss = -10 * Math.log10(transmissionCoefficient);
  
  return transmissionLoss;
}

/**
 * Calculate transmission loss for different material types
 */
export function getMaterialTransmissionLoss(
  materialType: string,
  materialName: string,
  frequencyGHz: number
): number {
  let material: MaterialProperties;
  
  switch (materialType) {
    case 'wall':
      material = MATERIAL_PROPERTIES[materialName as keyof typeof MATERIAL_PROPERTIES];
      break;
    case 'door':
      material = DOOR_PROPERTIES[materialName as keyof typeof DOOR_PROPERTIES];
      break;
    case 'object':
      material = OBJECT_PROPERTIES[materialName as keyof typeof OBJECT_PROPERTIES];
      break;
    default:
      return 0;
  }
  
  return calculateTransmissionLoss(material, frequencyGHz);
}

/**
 * Calculate attenuation from objects intersecting the line between two points
 * Now uses physics-based transmission loss calculation
 */
export function calculatePathAttenuation(
  from: Point,
  to: Point,
  objects: MapObject[],
  frequencyGHz: number = 2.4,
  usePhysicsBased: boolean = true
): number {
  let totalAttenuation = 0;

  for (const obj of objects) {
    if (obj.type === 'wall') {
      const wall = obj as Wall;
      if (lineSegmentsIntersect(from, to, wall.start, wall.end)) {
        if (usePhysicsBased) {
          totalAttenuation += getMaterialTransmissionLoss('wall', wall.material, frequencyGHz);
        } else {
          totalAttenuation += MATERIAL_ATTENUATION[wall.material];
        }
      }
    } else if (obj.type === 'door') {
      // Check if path intersects door bounds
      const door = obj;
      const doorBounds = getDoorBounds(door);
      if (pathIntersectsRect(from, to, doorBounds)) {
        if (usePhysicsBased) {
          totalAttenuation += getMaterialTransmissionLoss('door', door.material, frequencyGHz);
        } else {
          totalAttenuation += DOOR_ATTENUATION[door.material];
        }
      }
    } else if (obj.type === 'window') {
      const windowObj = obj;
      const windowBounds = getWindowBounds(windowObj);
      if (pathIntersectsRect(from, to, windowBounds)) {
        if (usePhysicsBased) {
          totalAttenuation += getMaterialTransmissionLoss('object', 'window', frequencyGHz);
        } else {
          totalAttenuation += OBJECT_ATTENUATION.window;
        }
      }
    } else if (obj.type === 'desk' || obj.type === 'chair' || obj.type === 'locker' || obj.type === 'misc') {
      const furniture = obj;
      const furnitureBounds = getFurnitureBounds(furniture);
      if (pathIntersectsRect(from, to, furnitureBounds)) {
        if (usePhysicsBased) {
          totalAttenuation += getMaterialTransmissionLoss('object', furniture.type, frequencyGHz);
        } else {
          totalAttenuation += OBJECT_ATTENUATION[furniture.type];
        }
      }
    }
  }

  return totalAttenuation;
}

/**
 * Get door bounds as rectangle
 */
function getDoorBounds(door: any): { x: number; y: number; width: number; height: number } {
  return {
    x: door.position.x - door.width / 2,
    y: door.position.y - 10,
    width: door.width,
    height: 20,
  };
}

/**
 * Get window bounds as rectangle
 */
function getWindowBounds(window: any): { x: number; y: number; width: number; height: number } {
  return {
    x: window.position.x - window.width / 2,
    y: window.position.y - window.height / 2,
    width: window.width,
    height: window.height,
  };
}

/**
 * Get furniture bounds as rectangle
 */
function getFurnitureBounds(furniture: any): { x: number; y: number; width: number; height: number } {
  return {
    x: furniture.position.x - furniture.width / 2,
    y: furniture.position.y - furniture.height / 2,
    width: furniture.width,
    height: furniture.height,
  };
}

/**
 * Check if a line segment intersects a rectangle
 */
function pathIntersectsRect(
  from: Point,
  to: Point,
  rect: { x: number; y: number; width: number; height: number }
): boolean {
  // Check if line intersects any of the four sides of the rectangle
  const corners = [
    { x: rect.x, y: rect.y },
    { x: rect.x + rect.width, y: rect.y },
    { x: rect.x + rect.width, y: rect.y + rect.height },
    { x: rect.x, y: rect.y + rect.height },
  ];

  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    if (lineSegmentsIntersect(from, to, corners[i], corners[next])) {
      return true;
    }
  }

  return false;
}

/**
 * Calculate signal strength at a point from a router
 */
export function calculateSignalStrength(
  router: Router,
  point: Point,
  objects: MapObject[],
  params?: SimulationParams
): number {
  // Null checks for safety
  if (!router || !router.position || !point) {
    console.warn('Invalid router or point in calculateSignalStrength');
    return -100;
  }

  const distMeters = distance(router.position, point) / 20; // Convert pixels to meters

  if (distMeters === 0) {
    return router.power || 20;
  }

  // Calculate FSPL with default frequency if not set
  const frequency = router.frequency || 2.4;
  const fspl = calculateFSPL(distMeters, frequency);

  // Calculate attenuation from objects
  const pathAttenuation = calculatePathAttenuation(router.position, point, objects);

  // Calculate base signal strength with default power if not set
  const routerPower = router.power || 20;
  let directSignalStrength = routerPower - fspl - pathAttenuation;

  // 추가 거리 감쇠 (현실적인 실내 환경 반영)
  // 15미터 이상부터 점진적 감쇠
  if (distMeters > 15) {
    const extraDistanceLoss = (distMeters - 15) * 1.5; // 15미터 초과 시 미터당 1.5dB 추가 손실
    directSignalStrength -= extraDistanceLoss;
  }

  // 거리에 따른 추가 페널티 (비선형 감쇠) - 완화
  const distancePenalty = Math.pow(distMeters / 8, 1.3) * 1.5; // 거리의 1.3제곱에 비례
  directSignalStrength -= distancePenalty;

  // Calculate signal with reflections (if walls exist)
  const walls = objects.filter(obj => obj.type === 'wall') as Wall[];
  let signalStrength = directSignalStrength;

  if (walls.length > 0) {
    // Use reflection calculation for more accurate signal strength
    signalStrength = calculateSignalWithReflections(
      router.position,
      point,
      walls,
      directSignalStrength,
      frequency
    );
  }

  // Apply user load penalty (reduces quality, not raw strength)
  if (params) {
    // 사용자 수에 따른 현실적인 대역폭 분할 및 간섭 고려
    const users = params.connectedUsers;

    if (users > 0) {
      // 1-10명: 약한 영향 (공유 대역폭)
      // 11-30명: 중간 영향 (혼잡 시작)
      // 31-50명: 강한 영향 (심각한 혼잡)
      // 51명 이상: 매우 강한 영향 (과부하)

      let userLoadPenalty = 0;

      if (users <= 10) {
        // 1-10명: 사용자당 0.5dB 손실
        userLoadPenalty = users * 0.5;
      } else if (users <= 30) {
        // 11-30명: 5dB + 추가 사용자당 1dB
        userLoadPenalty = 5 + (users - 10) * 1.0;
      } else if (users <= 50) {
        // 31-50명: 25dB + 추가 사용자당 1.5dB
        userLoadPenalty = 25 + (users - 30) * 1.5;
      } else {
        // 51명 이상: 55dB + 추가 사용자당 2dB (심각한 과부하)
        userLoadPenalty = 55 + (users - 50) * 2.0;
      }

      // 거리가 멀수록 사용자 부하의 영향이 더 큼 (재전송 증가)
      const distanceFactor = 1 + (distMeters / 20);
      userLoadPenalty *= distanceFactor;

      signalStrength -= userLoadPenalty;
    }

    // 환경 간섭 반영 (interference)
    if (params.interference !== undefined) {
      const interferenceLoss = (params.interference / 100) * 20; // Up to 20 dB penalty
      signalStrength -= interferenceLoss;
    }
  }

  return signalStrength;
}

/**
 * Get signal quality rating
 */
export function getSignalQuality(strengthDbm: number): 'strong' | 'medium' | 'weak' {
  if (strengthDbm >= -50) return 'strong';
  if (strengthDbm >= -70) return 'medium';
  return 'weak';
}

/**
 * Convert signal strength to color
 */
export function signalToColor(strengthDbm: number): string {
  if (strengthDbm >= -50) {
    // Strong: Green gradient
    const intensity = Math.min(255, Math.max(0, ((strengthDbm + 30) / 20) * 255));
    return `rgba(0, ${intensity}, 0, 0.6)`;
  } else if (strengthDbm >= -70) {
    // Medium: Yellow gradient
    const factor = (strengthDbm + 70) / 20;
    const red = 255;
    const green = Math.floor(factor * 255);
    return `rgba(${red}, ${green}, 0, 0.6)`;
  } else {
    // Weak: Red gradient
    const intensity = Math.max(100, Math.min(255, ((strengthDbm + 90) / 20) * 255));
    return `rgba(${intensity}, 0, 0, 0.6)`;
  }
}

/**
 * Generate heatmap data for entire map
 */
export function generateHeatmap(
  width: number,
  height: number,
  routers: Router[],
  objects: MapObject[],
  resolution: number = 20,
  params?: SimulationParams,
  startX: number = 0,
  startY: number = 0
): number[][] {
  const gridWidth = Math.ceil(width / resolution);
  const gridHeight = Math.ceil(height / resolution);
  const grid: number[][] = [];

  for (let y = 0; y < gridHeight; y++) {
    const row: number[] = [];
    for (let x = 0; x < gridWidth; x++) {
      const point = {
        x: startX + x * resolution + resolution / 2,
        y: startY + y * resolution + resolution / 2,
      };

      // Find strongest signal from all routers
      let maxStrength = -Infinity;
      for (const router of routers) {
        const strength = calculateSignalStrength(router, point, objects, params);
        maxStrength = Math.max(maxStrength, strength);
      }

      row.push(maxStrength);
    }
    grid.push(row);
  }

  return grid;
}

/**
 * Find optimal router positions (simple algorithm)
 */
export function findOptimalPositions(
  width: number,
  height: number,
  _objects: MapObject[],
  numRouters: number = 1
): Point[] {
  // Simple grid-based search for now
  const positions: Point[] = [];
  const step = 100; // Check every 100 pixels

  const candidates: { pos: Point; score: number }[] = [];

  for (let y = step; y < height; y += step) {
    for (let x = step; x < width; x += step) {
      const point = { x, y };

      // Calculate coverage score (simple distance-based)
      let score = 0;
      const samplePoints = 20;
      for (let i = 0; i < samplePoints; i++) {
        const sampleX = Math.random() * width;
        const sampleY = Math.random() * height;
        const dist = distance(point, { x: sampleX, y: sampleY });
        score += 1 / (dist + 1);
      }

      candidates.push({ pos: point, score });
    }
  }

  // Sort by score and take top N
  candidates.sort((a, b) => b.score - a.score);
  for (let i = 0; i < Math.min(numRouters, candidates.length); i++) {
    positions.push(candidates[i].pos);
  }

  return positions;
}
