# WiFi Signal Predictor

A comprehensive web application for designing and analyzing WiFi signal strength in various environments. Built with React, TypeScript, and physics-based signal propagation calculations.

## Features

### 🗺️ Interactive Map Editor
- **Grid-based Canvas**: 1 meter = 20 pixels with snap-to-grid functionality
- **Drawable Objects**:
  - Walls (Concrete/Brick/Wood with varying attenuation)
  - Doors (Wood/Glass)
  - Windows
  - Furniture (Desks, Chairs, Lockers)
  - WiFi Routers (configurable power and frequency)
- **Mouse Controls**:
  - Left click & drag: Draw walls
  - Left click: Place objects
  - Right click: Delete objects
  - Click to select and edit properties

### 📡 Physics-Based Signal Calculation
- **Free Space Path Loss (FSPL)**: `FSPL = 32.44 + 20log10(distance) + 20log10(frequency)`
- **Material Attenuation**:
  - Concrete: 15 dB
  - Brick: 10 dB
  - Wood: 3 dB
  - Glass: 2 dB
  - Furniture: 1-20 dB
- **Multi-path Propagation**: Direct path + reflection calculations
- **Ray Tracing**: Accurate signal reflection off walls

### 🎨 Real-time Visualization
- **Heatmap Overlay**: Color-coded signal strength
  - Green: Strong (-30 to -50 dBm)
  - Yellow: Medium (-50 to -70 dBm)
  - Red: Weak (-70 to -90 dBm)
- **Click-to-Analyze**: Click any point to see exact signal strength
- **Contour Lines**: Optional signal strength contours
- **Live Updates**: Recalculates on map changes with debouncing

### ⚙️ Dynamic Simulation Parameters
- **Connected Users Slider**: 0-100 users (affects signal quality)
- **Time of Day**: Simulates human density throughout the day
- **Optimal Position Finder**: Suggests best router placement
- **Toggle Options**: Show/hide heatmap and contours

### 🔗 Sharing System
- **Generate Shareable Links**: Create public links for your maps
- **QR Code Generation**: Easy mobile access
- **7-day Expiration**: Automatic link cleanup
- **View-only Access**: Shared maps are read-only

### 💾 Database Integration (Supabase)
- Save and load maps
- Share maps publicly
- PostgreSQL backend with JSONB storage

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Canvas Rendering**: HTML5 Canvas API
- **Backend**: Supabase (PostgreSQL)
- **Build Tool**: Vite
- **Routing**: React Router v6
- **QR Codes**: qrcode.react

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Supabase account (optional, for sharing features)

### Installation

1. Clone the repository:
```bash
cd wifi-signal-predictor
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. (Optional) Set up Supabase database:
- Create a new Supabase project
- Run the SQL migration in `supabase/migrations/001_create_tables.sql`

5. Start the development server:
```bash
npm run dev
```

6. Open http://localhost:5173 in your browser

## Usage

### Creating a Map

1. **Select a Tool**: Choose from the drawing tools in the left sidebar
2. **Draw Walls**: Click and drag to create walls
3. **Place Objects**: Click to place doors, windows, furniture, or routers
4. **Configure Objects**: Click on any object to edit its properties
5. **Add Routers**: Place WiFi routers and configure power (20-30 dBm) and frequency (2.4/5 GHz)

### Analyzing Signal Strength

1. **View Heatmap**: The color overlay shows signal strength in real-time
2. **Click for Details**: Click any point on the map to see exact dBm values
3. **Adjust Parameters**: Use the right panel to simulate different conditions
4. **Optimize Placement**: Enable "Show Optimal Positions" to find best router locations

### Sharing Your Map

1. **Generate Link**: Click "Generate Share Link" in the Share section
2. **Copy URL**: Copy the generated URL to share
3. **QR Code**: Show the QR code for mobile access
4. **Access**: Recipients can view the map at the shared URL (no account needed)

## Project Structure

```
wifi-signal-predictor/
├── src/
│   ├── components/          # React components
│   │   ├── MapEditor.tsx    # Main canvas editor
│   │   ├── HeatmapOverlay.tsx  # Signal visualization
│   │   ├── ObjectPalette.tsx   # Drawing tools
│   │   ├── PropertyEditor.tsx  # Object properties
│   │   ├── SimulationControls.tsx
│   │   ├── SignalAnalysis.tsx
│   │   ├── ShareControls.tsx
│   │   ├── Sidebar.tsx
│   │   └── RightPanel.tsx
│   ├── pages/               # Page components
│   │   ├── Editor.tsx       # Main editor page
│   │   └── SharedMap.tsx    # Public share view
│   ├── store/               # State management
│   │   └── mapStore.ts      # Zustand store
│   ├── utils/               # Utility functions
│   │   ├── signalCalculation.ts  # Physics engine
│   │   ├── rayTracing.ts         # Reflection calculations
│   │   └── colorScale.ts         # Color mapping
│   ├── hooks/               # Custom hooks
│   │   ├── useCanvas.ts     # Canvas utilities
│   │   └── useSupabase.ts   # Database operations
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── data/                # Example data
│   │   └── exampleMaps.ts
│   └── App.tsx              # Main app component
├── supabase/
│   └── migrations/
│       └── 001_create_tables.sql
├── public/
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Physics Calculations

### Signal Strength Formula
```
Signal Strength (dBm) = Router Power - FSPL - Path Attenuation - User Load Penalty

Where:
- FSPL = 20*log10(distance_m) + 20*log10(frequency_GHz) + 92.45
- Path Attenuation = Sum of material attenuations along path
- User Load Penalty = (connectedUsers / 100) * 10 dB
```

### Material Properties
| Material | Attenuation (dB) |
|----------|------------------|
| Concrete | 15 |
| Brick | 10 |
| Wood | 3 |
| Glass Door | 2 |
| Wood Door | 3 |
| Window | 2 |
| Desk | 2 |
| Chair | 1 |
| Locker | 20 |

## Deployment

### Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Set environment variables in Vercel dashboard

### Other Platforms

Build for production:
```bash
npm run build
```

The `dist/` folder contains the production build ready for deployment.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for any purpose.

## Acknowledgments

- Physics formulas based on ITU propagation models
- Inspired by WiFi planning tools used in enterprise environments
- Built as an educational tool for understanding WiFi signal propagation

## Support

For issues and questions, please open an issue on GitHub.
