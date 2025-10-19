export type ObjectType = 'wall' | 'door' | 'window' | 'desk' | 'chair' | 'locker' | 'misc' | 'router';

export type WallMaterial = 'concrete' | 'brick' | 'wood';
export type DoorMaterial = 'wood' | 'glass';

export interface Point {
  x: number;
  y: number;
}

export interface Wall {
  id: string;
  type: 'wall';
  start: Point;
  end: Point;
  material: WallMaterial;
  thickness: number;
}

export interface Door {
  id: string;
  type: 'door';
  position: Point;
  width: number;
  material: DoorMaterial;
  rotation: number;
}

export interface Window {
  id: string;
  type: 'window';
  position: Point;
  width: number;
  height: number;
  rotation: number;
}

export interface Furniture {
  id: string;
  type: 'desk' | 'chair' | 'locker' | 'misc';
  position: Point;
  width: number;
  height: number;
  rotation: number;
}

export interface Router {
  id: string;
  type: 'router';
  position: Point;
  x?: number; // for backward compatibility
  y?: number; // for backward compatibility
  power: number; // dBm (20-30)
  frequency: 2.4 | 5; // GHz
  name: string;
}

export type MapObject = Wall | Door | Window | Furniture | Router;

export interface MapData {
  id?: string;
  name: string;
  description?: string;
  width: number; // in meters
  height: number; // in meters
  objects: MapObject[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SimulationParams {
  connectedUsers: number;
  timeOfDay: number; // 0-23
  showOptimalPositions: boolean;
  interference?: number; // 0-100
}

export interface SignalStrength {
  x: number;
  y: number;
  strength: number; // dBm
  quality: 'strong' | 'medium' | 'weak';
}

export interface HeatmapData {
  width: number;
  height: number;
  grid: number[][]; // Signal strength values
}

export const MATERIAL_ATTENUATION: Record<WallMaterial, number> = {
  concrete: 15,
  brick: 10,
  wood: 3,
};

export const DOOR_ATTENUATION: Record<DoorMaterial, number> = {
  wood: 3,
  glass: 2,
};

export const OBJECT_ATTENUATION = {
  window: 2,
  desk: 2,
  chair: 1,
  locker: 20,
  misc: 3,
};

// Material properties for physics-based signal calculation
export interface MaterialProperties {
  relativePermittivity: number; // εr (dielectric constant)
  conductivity: number; // σ (S/m)
  thickness: number; // d (meters)
}

// Material properties for walls
export const MATERIAL_PROPERTIES: Record<WallMaterial, MaterialProperties> = {
  concrete: {
    relativePermittivity: 9.0,
    conductivity: 0.05,
    thickness: 0.3, // 30cm
  },
  brick: {
    relativePermittivity: 4.5,
    conductivity: 0.02,
    thickness: 0.25, // 25cm
  },
  wood: {
    relativePermittivity: 2.5,
    conductivity: 0.001,
    thickness: 0.05, // 5cm
  },
};

// Material properties for doors
export const DOOR_PROPERTIES: Record<DoorMaterial, MaterialProperties> = {
  wood: {
    relativePermittivity: 2.5,
    conductivity: 0.001,
    thickness: 0.04, // 4cm
  },
  glass: {
    relativePermittivity: 7.0,
    conductivity: 0.00001,
    thickness: 0.01, // 1cm
  },
};

// Material properties for objects
export const OBJECT_PROPERTIES = {
  window: {
    relativePermittivity: 7.0,
    conductivity: 0.00001,
    thickness: 0.006, // 6mm
  },
  desk: {
    relativePermittivity: 2.5,
    conductivity: 0.001,
    thickness: 0.03, // 3cm
  },
  chair: {
    relativePermittivity: 2.0,
    conductivity: 0.0005,
    thickness: 0.02, // 2cm
  },
  locker: {
    relativePermittivity: 1.0, // Metal (high reflection)
    conductivity: 10000000, // Very high for metal
    thickness: 0.002, // 2mm steel
  },
  misc: {
    relativePermittivity: 2.5,
    conductivity: 0.001,
    thickness: 0.025, // 2.5cm - generic object
  },
};

export const GRID_SIZE = 20; // pixels per meter
export const SNAP_TO_GRID = true;
