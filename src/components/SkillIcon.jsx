import {
  ArrowLeftRight, Boxes, Cable, Camera, CircuitBoard, Cog, Combine, Compass, Database, FlaskConical, Grip,
  LocateFixed, Map, Navigation, Network, Orbit, Radar, Route, Satellite, Sigma, Sparkles, Spline, Zap,
} from 'lucide-react'
import {
  siC, siCplusplus, siDocker, siGit, siGnubash, siNvidia, siOpencv, siPytorch, siPython, siRos,
  siStmicroelectronics, siUbuntu,
} from 'simple-icons'

// Brand logos (Simple Icons) for tools; line icons (Lucide) for concepts. Keyed by label in both languages.
const BRAND = {
  'ROS2 (Humble)': siRos,
  OpenCV: siOpencv,
  STM32: siStmicroelectronics,
  'NVIDIA Jetson': siNvidia,
  'C++': siCplusplus,
  C: siC,
  Python: siPython,
  Bash: siGnubash,
  'Linux (Ubuntu)': siUbuntu,
  Docker: siDocker,
  Git: siGit,
  PyTorch: siPytorch,
}

const LINE = {
  Nav2: Navigation,
  '3D SLAM': Map, 'SLAM 3D': Map,
  Localization: LocateFixed, 'Localización': LocateFixed,
  'Path planning': Route, 'Planeación de rutas': Route,
  'Trajectory tracking': Spline, 'Seguimiento de trayectorias': Spline,
  'VLP-16 LiDAR': Radar, 'LiDAR VLP-16': Radar,
  'RGB-D cameras': Camera, 'Cámaras RGB-D': Camera,
  'RTK GPS': Satellite,
  IMU: Compass,
  'Sensor fusion': Combine, 'Fusión de sensores': Combine,
  'Point clouds': Grip, 'Nubes de puntos': Grip,
  'CAN bus': Network,
  'Motor control': Cog, 'Control de motores': Cog,
  'PCB design': CircuitBoard, 'Diseño PCB': CircuitBoard,
  'UART · SPI · I2C · PWM': Cable,
  'Digital twins': Boxes, 'Gemelos digitales': Boxes,
  '3D Gaussian Splatting': Sparkles,
  Gazebo: Orbit,
  'Sim-to-real': ArrowLeftRight,
  'Rapid prototyping': Zap, 'Prototipado rápido': Zap,
  'Field testing': FlaskConical, 'Pruebas de campo': FlaskConical,
  SQL: Database,
  MATLAB: Sigma,
}

// Relative luminance of a hex color; very dark brand colors (ROS, ST) disappear on the dark theme.
function isDark(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.05
}

export default function SkillIcon({ name }) {
  const brand = BRAND[name]
  if (brand) {
    const cls = `skill-icon skill-icon--brand${isDark(brand.hex) ? ' skill-icon--dark-brand' : ''}`
    return (
      <span className={cls} style={{ '--brand': `#${brand.hex}` }} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d={brand.path} /></svg>
      </span>
    )
  }
  const Line = LINE[name]
  return (
    <span className="skill-icon" aria-hidden="true">
      {Line ? <Line size={18} strokeWidth={1.75} /> : <span className="skill-dot" />}
    </span>
  )
}
