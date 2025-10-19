/**
 * Convert signal strength (dBm) to color
 * Ultra-granular gradient with 5dBm steps for clear distinction
 */
export function signalToColor(strengthDbm: number, alpha: number = 0.6): string {
  // 5dBm 단위로 세분화된 초정밀 그라데이션

  if (strengthDbm >= -20) {
    // 최고 신호: 매우 진한 청록색
    return `rgba(0, 100, 50, ${alpha})`;
  } else if (strengthDbm >= -25) {
    // 거의 최고: 진한 초록 + 청록
    return `rgba(0, 120, 40, ${alpha})`;
  } else if (strengthDbm >= -30) {
    // 매우 강함 1단계: 매우 진한 초록
    return `rgba(0, 140, 0, ${alpha})`;
  } else if (strengthDbm >= -35) {
    // 매우 강함 2단계: 진한 초록
    return `rgba(0, 160, 0, ${alpha})`;
  } else if (strengthDbm >= -40) {
    // 매우 강함 3단계: 진한 초록
    return `rgba(0, 180, 0, ${alpha})`;
  } else if (strengthDbm >= -45) {
    // 강함 1단계: 중간 진한 초록
    return `rgba(0, 200, 0, ${alpha})`;
  } else if (strengthDbm >= -50) {
    // 강함 2단계: 중간 초록
    return `rgba(0, 220, 0, ${alpha})`;
  } else if (strengthDbm >= -55) {
    // 양호 1단계: 밝은 초록
    return `rgba(50, 240, 0, ${alpha})`;
  } else if (strengthDbm >= -60) {
    // 양호 2단계: 연한 초록
    return `rgba(100, 255, 0, ${alpha})`;
  } else if (strengthDbm >= -65) {
    // 중간 1단계: 초록-노랑
    return `rgba(150, 255, 0, ${alpha})`;
  } else if (strengthDbm >= -70) {
    // 중간 2단계: 노랑-초록
    return `rgba(200, 255, 0, ${alpha})`;
  } else if (strengthDbm >= -75) {
    // 약함 1단계: 노랑
    return `rgba(255, 255, 0, ${alpha})`;
  } else if (strengthDbm >= -80) {
    // 약함 2단계: 주황-노랑
    return `rgba(255, 200, 0, ${alpha})`;
  } else if (strengthDbm >= -85) {
    // 매우 약함 1단계: 주황
    return `rgba(255, 150, 0, ${alpha})`;
  } else if (strengthDbm >= -90) {
    // 매우 약함 2단계: 주황-빨강
    return `rgba(255, 100, 0, ${alpha})`;
  } else if (strengthDbm >= -95) {
    // 거의 없음 1단계: 빨강-주황
    return `rgba(255, 50, 0, ${alpha})`;
  } else if (strengthDbm >= -100) {
    // 거의 없음 2단계: 빨강
    return `rgba(255, 0, 0, ${alpha})`;
  } else {
    // 신호 없음: 진한 빨강
    return `rgba(150, 0, 0, ${alpha})`;
  }
}

/**
 * Get text color for signal display
 */
export function getSignalTextColor(strengthDbm: number): string {
  if (strengthDbm >= -20) return '#00dddd'; // Cyan
  if (strengthDbm >= -40) return '#00cc00'; // Dark green
  if (strengthDbm >= -50) return '#00ff00'; // Bright green
  if (strengthDbm >= -60) return '#88ff00'; // Yellow-green
  if (strengthDbm >= -70) return '#ffcc00'; // Yellow
  if (strengthDbm >= -80) return '#ff8800'; // Orange
  if (strengthDbm >= -90) return '#ff4400'; // Red-orange
  return '#cc0000'; // Red
}

/**
 * Get quality label
 */
export function getQualityLabel(strengthDbm: number): string {
  if (strengthDbm >= -20) return '최고 (Excellent)';
  if (strengthDbm >= -40) return '매우 강함 (Very Strong)';
  if (strengthDbm >= -50) return '강함 (Strong)';
  if (strengthDbm >= -60) return '양호 (Good)';
  if (strengthDbm >= -70) return '중간 (Fair)';
  if (strengthDbm >= -80) return '약함 (Weak)';
  if (strengthDbm >= -90) return '매우 약함 (Very Weak)';
  if (strengthDbm >= -100) return '거의 없음 (Poor)';
  return '신호 없음 (No Signal)';
}

/**
 * Get color for contour lines
 */
export function getContourColor(strengthDbm: number): string {
  if (strengthDbm >= -40) return '#00ffff'; // Cyan
  if (strengthDbm >= -50) return '#00ff00'; // Bright green
  if (strengthDbm >= -60) return '#88ff00'; // Yellow-green
  if (strengthDbm >= -70) return '#ffcc00'; // Yellow
  if (strengthDbm >= -80) return '#ff8800'; // Orange
  return '#ff0000'; // Red
}
