# Quick Start Guide

## 🎉 Project Successfully Created!

Your WiFi Signal Predictor application is ready to use!

## 📁 What Was Created

A complete, production-ready web application with:
- ✅ Physics-based WiFi signal calculation engine
- ✅ Interactive map editor with canvas drawing
- ✅ Real-time heatmap visualization
- ✅ Property editor for all objects
- ✅ Simulation controls (user load, time of day)
- ✅ Sharing system with QR codes
- ✅ Supabase integration for database
- ✅ Example maps (Classroom & Office)
- ✅ Complete TypeScript type safety
- ✅ Tailwind CSS styling
- ✅ Production build ready

## 🚀 Getting Started

### 1. Navigate to the project
```bash
cd wifi-signal-predictor
```

### 2. Start the development server
```bash
npm run dev
```

### 3. Open your browser
Navigate to: http://localhost:5173

## 🎯 Basic Usage

1. **Select a Tool**: Click on one of the drawing tools in the left sidebar (Wall, Door, Window, Desk, Chair, Router)

2. **Draw on Canvas**:
   - **Walls**: Click and drag to create walls
   - **Objects**: Click once to place doors, windows, furniture, or routers
   - **Select**: Click on objects to edit their properties
   - **Delete**: Right-click on any object to delete it

3. **Add a Router**:
   - Select the Router tool (📡)
   - Click anywhere on the map
   - The heatmap will automatically appear

4. **View Signal Strength**:
   - The color overlay shows signal strength
   - Click anywhere to see exact dBm values
   - Green = Strong, Yellow = Medium, Red = Weak

5. **Adjust Settings**:
   - Use the right panel to change simulation parameters
   - Toggle connected users (0-100)
   - Change time of day
   - Show/hide heatmap and contours

6. **Try Example Maps**:
   - Scroll down in the left sidebar
   - Click "Classroom Example" or "Office Example"
   - See pre-built scenarios

## 🔧 Configuration

### Set up Supabase (Optional - for sharing features)

1. Create a Supabase project at https://supabase.com

2. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

3. Add your Supabase credentials to `.env`:
```
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

4. Run the SQL migration:
   - Go to your Supabase dashboard
   - Open SQL Editor
   - Paste the content from `supabase/migrations/001_create_tables.sql`
   - Run the query

## 📦 Production Build

```bash
npm run build
```

The production-ready files will be in the `dist/` folder.

## 🌐 Deploy to Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Set environment variables in Vercel dashboard

## 📖 Features Overview

### Map Editor
- Grid-based canvas (1m = 20px)
- Snap-to-grid drawing
- Multiple object types
- Property editing
- Right-click to delete

### Physics Engine
- Free Space Path Loss (FSPL) calculation
- Material-based attenuation
- Multi-path propagation
- Ray tracing for reflections

### Visualization
- Real-time heatmap
- Color-coded strength levels
- Click-to-analyze
- Contour lines option

### Objects & Materials

**Walls:**
- Concrete: 15 dB attenuation
- Brick: 10 dB attenuation
- Wood: 3 dB attenuation

**Doors:**
- Wood: 3 dB
- Glass: 2 dB

**Furniture:**
- Desk: 2 dB
- Chair: 1 dB
- Locker: 20 dB

**Routers:**
- Power: 20-30 dBm
- Frequency: 2.4 GHz or 5 GHz

## 🐛 Troubleshooting

### Port already in use
```bash
# Kill the process on port 5173
npx kill-port 5173
```

### Build errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Heatmap not showing
- Make sure you have at least one router placed
- Check that "Show Heatmap" is enabled in the right panel
- Click "Recalculate Signal" button

## 📚 Learn More

- Read the full README.md for detailed documentation
- Explore the example maps to understand best practices
- Check out the physics calculations in `/src/utils/signalCalculation.ts`

## 💡 Tips

1. **Start Simple**: Begin with the example maps to understand the tool
2. **Add Routers First**: Place routers before adding walls to see signal degradation
3. **Use Contours**: Enable contour lines to see signal boundaries clearly
4. **Experiment**: Try different wall materials and router positions
5. **Share**: Generate a share link to show your design to others

## 🎓 Educational Use

This tool is perfect for:
- Understanding WiFi signal propagation
- Learning about radio frequency physics
- Planning real-world WiFi deployments
- Teaching wireless networking concepts
- Physics and engineering education

---

**Enjoy building your WiFi signal maps!** 🎉

For questions or issues, please check the README.md or create an issue on GitHub.
