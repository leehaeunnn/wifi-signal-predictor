import { create } from 'zustand';
import type { MapObject, MapData, SimulationParams, Router } from '../types';

export type GameMode = 'create' | 'analyze';
export type CreateStep = 'welcome' | 'draw-walls' | 'add-doors' | 'add-furniture' | 'place-router' | 'complete';
export type AnalyzeStep = 'view-signal' | 'adjust-settings' | 'optimize' | 'share';

interface MapStore {
  // Map state
  mapData: MapData;
  objects: MapObject[];
  selectedObjectId: string | null;

  // History for undo
  history: MapObject[][];
  historyIndex: number;

  // Game mode
  gameMode: GameMode;
  createStep: CreateStep;
  analyzeStep: AnalyzeStep;

  // Drawing state
  drawingMode: 'wall' | 'door' | 'window' | 'desk' | 'chair' | 'locker' | 'misc' | 'router' | 'select' | 'delete' | null;
  isDrawing: boolean;

  // Simulation state
  simulationParams: SimulationParams;
  showHeatmap: boolean;
  showContours: boolean;
  isCalculating: boolean;
  
  // Analysis visualization
  showLocationMarkers: boolean;
  heatmapOpacity: number;
  
  // Clicked location for analysis
  clickedLocation: { x: number; y: number; strength: number } | null;

  // Zoom and pan state
  scale: number;
  offset: { x: number; y: number };
  
  // Signal strength range filter
  signalRangeFilter: { min: number; max: number; enabled: boolean };
  setSignalRangeFilter: (filter: { min: number; max: number; enabled: boolean }) => void;

  // Heatmap cache
  heatmapData: number[][] | null;
  lastCalculationTime: number;

  // Actions
  setMapData: (data: MapData) => void;
  setObjects: (objects: MapObject[]) => void;
  addObject: (object: MapObject) => void;
  updateObject: (id: string, updates: Partial<MapObject>) => void;
  deleteObject: (id: string) => void;
  selectObject: (id: string | null) => void;

  setGameMode: (mode: GameMode) => void;
  setCreateStep: (step: CreateStep) => void;
  setAnalyzeStep: (step: AnalyzeStep) => void;
  nextStep: () => void;
  prevStep: () => void;

  setDrawingMode: (mode: 'wall' | 'door' | 'window' | 'desk' | 'chair' | 'locker' | 'misc' | 'router' | 'select' | 'delete' | null) => void;
  setIsDrawing: (isDrawing: boolean) => void;

  updateSimulationParams: (params: Partial<SimulationParams>) => void;
  setShowHeatmap: (show: boolean) => void;
  setShowContours: (show: boolean) => void;
  setIsCalculating: (calculating: boolean) => void;
  
  setShowLocationMarkers: (show: boolean) => void;
  setHeatmapOpacity: (opacity: number) => void;
  setClickedLocation: (location: { x: number; y: number; strength: number } | null) => void;

  setScale: (scale: number) => void;
  setOffset: (offset: { x: number; y: number }) => void;

  setHeatmapData: (data: number[][]) => void;
  clearHeatmapCache: () => void;
  setMapSize: (width: number, height: number) => void;

  resetMap: () => void;

  getRouters: () => Router[];

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const defaultMapData: MapData = {
  name: 'Untitled Map',
  description: '',
  width: 1000,
  height: 800,
  objects: [],
};

const defaultSimulationParams: SimulationParams = {
  connectedUsers: 0,
  timeOfDay: 12,
  showOptimalPositions: false,
};

export const useMapStore = create<MapStore>((set, get) => ({
  // Initial state
  mapData: defaultMapData,
  objects: [],
  selectedObjectId: null,

  // History
  history: [[]],
  historyIndex: 0,

  gameMode: 'create',
  createStep: 'welcome',
  analyzeStep: 'view-signal',

  drawingMode: null,
  isDrawing: false,

  simulationParams: defaultSimulationParams,
  showHeatmap: true,
  showContours: false,
  isCalculating: false,
  
  showLocationMarkers: true,
  heatmapOpacity: 0.6,
  clickedLocation: null,
  
  scale: 1,
  offset: { x: 0, y: 0 },
  
  signalRangeFilter: { min: -100, max: -30, enabled: false },

  heatmapData: null,
  lastCalculationTime: 0,

  // Actions
  setMapData: (data) => set({
    mapData: data,
    objects: data.objects,
    heatmapData: null,
  }),

  setObjects: (objects) => set({
    objects: objects,
    heatmapData: null,
  }),

  addObject: (object) => set((state) => {
    const newObjects = [...state.objects, object];

    // Add to history
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(newObjects);

    return {
      objects: newObjects,
      mapData: { ...state.mapData, objects: newObjects },
      heatmapData: null, // Clear cache
      history: newHistory,
      historyIndex: newHistory.length - 1,
    };
  }),

  updateObject: (id, updates) => set((state) => {
    const newObjects = state.objects.map((obj) =>
      obj.id === id ? { ...obj, ...updates } as MapObject : obj
    );

    // Add to history
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(newObjects);

    return {
      objects: newObjects,
      mapData: { ...state.mapData, objects: newObjects },
      heatmapData: null, // Clear cache
      history: newHistory,
      historyIndex: newHistory.length - 1,
    };
  }),

  deleteObject: (id) => set((state) => {
    const newObjects = state.objects.filter((obj) => obj.id !== id);

    // Add to history
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(newObjects);

    return {
      objects: newObjects,
      mapData: { ...state.mapData, objects: newObjects },
      selectedObjectId: state.selectedObjectId === id ? null : state.selectedObjectId,
      heatmapData: null, // Clear cache
      history: newHistory,
      historyIndex: newHistory.length - 1,
    };
  }),

  selectObject: (id) => set({ selectedObjectId: id }),

  setGameMode: (mode) => set({ 
    gameMode: mode,
    createStep: mode === 'create' ? 'welcome' : get().createStep,
    analyzeStep: mode === 'analyze' ? 'view-signal' : get().analyzeStep,
  }),

  setCreateStep: (step) => set({ createStep: step }),
  
  setAnalyzeStep: (step) => set({ analyzeStep: step }),

  nextStep: () => set((state) => {
    if (state.gameMode === 'create') {
      const steps: CreateStep[] = ['welcome', 'draw-walls', 'add-doors', 'add-furniture', 'place-router', 'complete'];
      const currentIndex = steps.indexOf(state.createStep);
      if (currentIndex < steps.length - 1) {
        return { createStep: steps[currentIndex + 1] };
      }
    } else {
      const steps: AnalyzeStep[] = ['view-signal', 'adjust-settings', 'optimize', 'share'];
      const currentIndex = steps.indexOf(state.analyzeStep);
      if (currentIndex < steps.length - 1) {
        return { analyzeStep: steps[currentIndex + 1] };
      }
    }
    return state;
  }),

  prevStep: () => set((state) => {
    if (state.gameMode === 'create') {
      const steps: CreateStep[] = ['welcome', 'draw-walls', 'add-doors', 'add-furniture', 'place-router', 'complete'];
      const currentIndex = steps.indexOf(state.createStep);
      if (currentIndex > 0) {
        return { createStep: steps[currentIndex - 1] };
      }
    } else {
      const steps: AnalyzeStep[] = ['view-signal', 'adjust-settings', 'optimize', 'share'];
      const currentIndex = steps.indexOf(state.analyzeStep);
      if (currentIndex > 0) {
        return { analyzeStep: steps[currentIndex - 1] };
      }
    }
    return state;
  }),

  setDrawingMode: (mode) => set({ drawingMode: mode, selectedObjectId: null }),

  setIsDrawing: (isDrawing) => set({ isDrawing }),

  updateSimulationParams: (params) => set((state) => ({
    simulationParams: { ...state.simulationParams, ...params },
    heatmapData: null, // Clear cache when params change
  })),

  setShowHeatmap: (show) => set({ showHeatmap: show }),

  setShowContours: (show) => set({ showContours: show }),

  setIsCalculating: (calculating) => set({ isCalculating: calculating }),
  
  setShowLocationMarkers: (show) => set({ showLocationMarkers: show }),
  
  setHeatmapOpacity: (opacity) => set({ heatmapOpacity: opacity }),
  
  setClickedLocation: (location) => set({ clickedLocation: location }),
  
  setScale: (scale) => set({ scale }),
  setOffset: (offset) => set({ offset }),
  
  setSignalRangeFilter: (filter) => set({ signalRangeFilter: filter }),

  setHeatmapData: (data) => set({
    heatmapData: data,
    lastCalculationTime: Date.now(),
  }),

  clearHeatmapCache: () => set({ heatmapData: null }),

  setMapSize: (width, height) => set((state) => ({
    mapData: { ...state.mapData, width, height },
    heatmapData: null,
  })),

  resetMap: () => set({
    mapData: defaultMapData,
    objects: [],
    selectedObjectId: null,
    heatmapData: null,
  }),

  getRouters: () => {
    return get().objects.filter((obj) => obj.type === 'router') as Router[];
  },

  undo: () => set((state) => {
    if (state.historyIndex > 0) {
      const newIndex = state.historyIndex - 1;
      const newObjects = state.history[newIndex];

      return {
        objects: newObjects,
        mapData: { ...state.mapData, objects: newObjects },
        historyIndex: newIndex,
        selectedObjectId: null,
        heatmapData: null,
      };
    }
    return state;
  }),

  redo: () => set((state) => {
    if (state.historyIndex < state.history.length - 1) {
      const newIndex = state.historyIndex + 1;
      const newObjects = state.history[newIndex];

      return {
        objects: newObjects,
        mapData: { ...state.mapData, objects: newObjects },
        historyIndex: newIndex,
        selectedObjectId: null,
        heatmapData: null,
      };
    }
    return state;
  }),

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,
}));
