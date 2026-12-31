# AETHER · Smart Lift & Automated Stack Parking System

A futuristic, interactive 3D mobile-first web application combining a **Smart Elevator Operation Interface** and an **Automated Stack Parking Management System** with inclusive universal accessibility.

## Key Features

### 1. Smart Mobility Home Dashboard
- Live interactive 3D miniature previews for both **Smart Lift** and **Smart Stack Parking**
- Smart building status telemetry (active lifts, open parking bays, power load, lobby climate)
- Quick access actions, notifications feed, resident profile, theme switcher (**Dark / Light**), and desktop **Mobile Frame** preview toggle

### 2. Smart Lift Operation Interface
- Interactive 3D panoramic glass elevator shaft (orbit & zoom) spanning **B2 to Floor 20** with moving counterweight, dynamic suspension cables, glowing floor slabs, and sliding bi-parting doors
- Smooth animated cabin travel, live direction indicator (`UP` / `DOWN` / `IDLE`), ETA countdown, and real-time status (`AVAILABLE`, `MOVING`, `ARRIVING`, `DOOR OPEN`, `EMERGENCY`, `OVERLOAD`)
- Door Open/Close controls, Emergency Assistance SOS, Overload sensor test, Priority mode, Assisted Drop-Off, Wheelchair mode (visual ramp lip & extended door hold), Voice command assistant, and raised 6-dot **Braille** tactile overlays

### 3. Automated Stack Parking Management
- Interactive 3D mechanical 4-level vertical parking tower with sculpted metallic EV vehicles, telescoping hydraulic lift piston, sliding transfer shuttle, clickable slot badges (`A1`–`B4`), and optical LiDAR safety laser curtain
- Animated vehicle **retrieval** and **auto-allocated storage** choreography from rack bay to ground exit
- Registration plate lookup, color/model/body-type selector, ETA & progress bar, **Obstruction Sensor** test, and **Emergency Stop / Resume**

### 4. Inclusive UX & Accessibility
- **Senior Friendly Mode**: Enlarged buttons, floor pads, and typography
- **Wheelchair Mode**: Extended door dwell time and illuminated cabin ramp indicator
- **Braille Tactile Indicators**: Authentic 6-dot SVG Braille cells across key controls
- **Voice Command & Speech Guidance**: Web Speech API integration with one-tap prompt fallback
- **High-Contrast AAA Mode** + **Dark / Light** theme support

## Tech Stack
- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS v4**
- **Three.js** + **React Three Fiber** + **Drei**
- **Framer Motion** + **Lucide React**

## Getting Started

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

> **Note:** `vite.config.ts` includes a conditional `hashSafeResolver` plugin that activates only when the project path contains `#` (for example, Windows usernames like `#DELL`), keeping standard Vite resolution intact everywhere else.
