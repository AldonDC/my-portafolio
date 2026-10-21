// All site content lives here. Edit this file to update the portfolio.

// Prefix for files in /public, so paths keep working under a sub-path deploy (e.g. GitHub Pages).
const asset = (path) => import.meta.env.BASE_URL + path

// Leave a link empty ('') to hide its card.
export const links = {
  email: 'alfonsosolisdiaz09@gmail.com',
  linkedin: '', // e.g. 'https://www.linkedin.com/in/your-profile'
  github: 'https://github.com/AldonDC',
  cv: '', // e.g. asset('Alfonso_Solis_Diaz_CV.pdf') once the PDF is in /public
  doi: 'https://doi.org/10.1109/LARS69345.2025.11272964',
}

// Optional photos. Drop files at these paths inside /public; missing ones are hidden.
export const photos = {
  profile: asset('img/profile.jpg'),
}

export const paperFigure = asset('img/paper/lars2025-results.jpg')

export const heroMedia = { src: asset('media/slam-mapping.mp4'), poster: asset('media/slam-mapping.jpg') }

// Media and code links shared by both languages, keyed by project id.
const repo = (name) => `https://github.com/AldonDC/${name}`
export const projectMedia = {
  campus: { video: asset('media/campus-rtk.mp4'), poster: asset('media/campus-rtk.jpg'), repo: repo('AMR-Tec-Research-') },
  roboracer: { video: asset('media/roboracer-qcar.mp4'), poster: asset('media/roboracer-qcar.jpg'), repo: repo('roboracer-autonomous-stack') },
  puzzlebot: { video: asset('media/puzzlebot-nav.mp4'), poster: asset('media/puzzlebot-nav.jpg'), repo: repo('manchester_bloque8') },
  edge: { img: asset('img/projects/edge-perception.jpg') },
  realtosim: { img: asset('img/projects/real-to-sim.jpg'), paper: true, repo: repo('LARS2025-PointCloudPipeline') },
  pioneer: { img: asset('img/projects/pioneer.jpg'), repo: repo('ros2_p3dx_vision') },
  tractor: { img: asset('img/projects/tractor.jpg'), repo: repo('stm32-autonomous-tractor') },
}

// Field gallery media, keyed by id (captions live in each language below).
export const galleryMedia = {
  vehicle: { video: asset('media/amr-vehicle-field.mp4'), poster: asset('media/amr-vehicle-field.jpg') },
  canBoard: { img: asset('img/gallery/can-control-board.jpg') },
  canEnclosure: { img: asset('img/gallery/can-board-enclosure.jpg') },
  qcar: { img: asset('img/gallery/qcar-track.jpg') },
}

const en = {
  nav: { about: 'about', experience: 'experience', projects: 'projects', research: 'research', skills: 'skills', contact: 'contact' },
  hero: {
    status: 'Open to Autonomous Vehicle & R&D roles',
    role: 'Robotics Engineer · Autonomous Vehicles · R&D',
    lede: 'I build autonomous ground vehicles across the full stack: from motor-control PCBs and CAN-bus electronics to ROS2 perception, 3D SLAM and path planning.',
    ctaWork: 'See projects',
    ctaCv: 'Download CV',
    ctaContact: 'Get in touch',
    mediaLabel: '3D LiDAR SLAM map being built along a campus loop',
    mediaTitle: '3D LiDAR SLAM · AMR Lab',
    mediaCaption: 'Point-cloud map built along a campus loop. Pink: SLAM trajectory · dotted: RTK-GPS ground truth.',
  },
  stats: [
    { k: 'IEEE LARS 2025', v: 'Peer-reviewed paper · first author' },
    { k: 'VLP-16 · RTK GPS', v: 'Sensor fusion for 3D SLAM' },
    { k: 'CAN master–slave', v: 'Custom motor-control PCBs' },
    { k: 'NVIDIA Jetson', v: 'Real-time edge perception' },
  ],
  about: {
    title: 'Hardware, software, and everything in between',
    photoAlt: 'Alfonso at the Tec de Monterrey graduation ceremony, Estadio Borregos',
    photoCaption: 'Class of 2026 · Tec de Monterrey',
    body: [
      'I graduated from Tecnológico de Monterrey in Robotics and Digital Systems Engineering. What I enjoy most is understanding a robotic system end to end: sensors and electronics, firmware, localization, planning and decision-making.',
      'I have built a ROS2 navigation stack for a campus cargo/passenger vehicle, a real-time perception system on embedded GPUs, and the CAN-bus electronics that keep a traction system in sync. Today I also ship full-stack software in production, which taught me what it takes for a system to keep working outside the lab.',
    ],
    facts: [
      ['Degree', 'B.S. Robotics & Digital Systems Engineering, Tec de Monterrey · GPA 90/100'],
      ['Now', 'Junior Full Stack Engineer at Crossdock'],
      ['Focus', 'Autonomous navigation, 3D SLAM, sensor fusion, embedded control'],
      ['Languages', 'Spanish (native) · English (B2)'],
      ['Based in', 'Nuevo León, Mexico'],
    ],
  },
  experience: {
    title: 'Experience',
    items: [
      {
        org: 'Crossdock',
        role: 'Junior Full Stack Engineer',
        date: 'Sep 2026 – Present',
        place: 'San Pedro Garza García, N.L.',
        current: true,
        points: [
          'Develop and maintain full-stack applications and REST APIs supporting data-driven internal operations.',
          'Implement automation workflows and AI/LLM integrations to digitalize and optimize operational processes.',
          'Troubleshoot production issues and improve performance and reliability.',
        ],
        tags: ['REST APIs', 'Automation', 'AI/LLM', 'Git'],
      },
      {
        org: 'Nuclea Solutions',
        role: 'Robotics & Edge AI Engineer Intern, Autonomous Perception',
        date: 'Feb 2026 – Jul 2026',
        place: 'Remote · Mexico',
        points: [
          'Built the real-time perception system for autonomous surveillance stations on NVIDIA Jetson: multi-camera integration, YOLOv8 detection, ByteTrack multi-object tracking and OSNet cross-camera re-identification.',
          'Optimized on-device inference and service orchestration for continuous operation, and built the edge-to-cloud link (REST, WebSockets, PostgreSQL) for remote monitoring and telemetry.',
        ],
        tags: ['Jetson', 'YOLOv8', 'ByteTrack', 'OSNet', 'PostgreSQL'],
      },
      {
        org: 'AMR Lab · Tec de Monterrey',
        role: 'Engineering Intern, Autonomous Vehicles & Perception',
        date: 'Aug 2025 – Jul 2026',
        place: 'Puebla, Mexico',
        points: [
          'Built an end-to-end ROS2 autonomous navigation system for a campus cargo/passenger ground vehicle in mixed indoor–outdoor environments; also worked on Pioneer 3DX and PuzzleBot.',
          'Designed a sensor-fusion pipeline (Velodyne VLP-16 LiDAR, vision, RTK GPS) feeding a 3D SLAM stack for real-time mapping, localization, planning and tracking.',
          'Designed motor-control PCBs with a CAN-bus master–slave architecture to synchronize the traction system under varying payloads.',
        ],
        tags: ['ROS2', 'C/C++', '3D SLAM', 'VLP-16', 'CAN bus', 'PCB'],
      },
      {
        org: 'Sin Miedo a la Corriente (SMALC)',
        role: 'Robotics Instructor',
        date: 'Aug 2023 – Aug 2025',
        place: 'Monterrey, Mexico',
        points: ['Taught robotics, programming and electronics through hands-on design–build–test projects.'],
        tags: ['Teaching', 'Electronics'],
      },
    ],
  },
  projects: {
    title: 'Selected work',
    items: [
      {
        feature: true,
        id: 'campus',
        context: 'AMR Lab · Tec de Monterrey',
        year: '2025 – 2026',
        title: 'Campus Autonomous Ground Vehicle',
        desc: 'Full autonomy stack for a cargo/passenger vehicle that drives across indoor and outdoor campus areas, with a duty cycle close to industrial tow tractors.',
        points: [
          'ROS2 navigation: localization, path planning and trajectory tracking',
          'Fusion of Velodyne VLP-16, cameras and RTK GPS into a 3D SLAM stack',
          'Custom motor-control PCBs on a CAN-bus master–slave network',
          'Stable autonomous operation under varying payloads',
        ],
        chips: ['ROS2 Humble', 'Nav2', '3D SLAM', 'VLP-16', 'RTK GPS', 'CAN bus', 'PCB design'],
        caption: 'Mission control: RTK-GPS trajectory over the campus satellite map',
      },
      {
        id: 'roboracer',
        feature: true,
        context: 'Tec de Monterrey · Integration project',
        year: '2026',
        title: 'RoboRacer · Autonomous QCar',
        desc: 'Perception, planning and control integrated in real time on a 1:10 Quanser QCar with an NVIDIA Jetson. The car follows the lane by vision, detects obstacles and goes around them without collision.',
        points: [
          "Lane detection with bird's-eye view and polynomial fitting",
          'Vision–LiDAR fusion driving an obstacle-avoidance state machine',
          'Adaptive Pure Pursuit with dynamic lookahead at 50 Hz',
          'Gazebo Harmonic twin: waypoint time-trials and potential-field avoidance',
        ],
        chips: ['ROS 2 Jazzy', 'Gazebo Harmonic', 'Pure Pursuit', 'RealSense D435', 'LiDAR', 'Jetson'],
        caption: 'Physical QCar run: lane following and obstacle avoidance',
      },
      {
        id: 'puzzlebot',
        feature: true,
        context: 'Manchester Robotics · Tec de Monterrey',
        year: '2026',
        title: 'PuzzleBot · Waypoint Navigation',
        desc: 'Autonomous navigation for the PuzzleBot differential robot in ROS2 Humble: it localizes itself with ArUco landmarks, avoids walls with LiDAR and visits a sequence of waypoints through a maze.',
        points: [
          'EKF localization fusing odometry and ArUco marker detections',
          'LiDAR-based obstacle avoidance while tracking each waypoint',
          'Validated in Gazebo and visualized live in RViz',
        ],
        chips: ['ROS2 Humble', 'Gazebo', 'EKF', 'ArUco', 'LiDAR', 'Python'],
        caption: 'Gazebo (left) and RViz (right): pose, path, ArUco markers and LiDAR',
      },
      {
        id: 'realtosim',
        feature: true,
        context: 'IEEE LARS 2025',
        year: '2025',
        title: 'Real-to-Sim Scene Alignment',
        desc: 'A pipeline that aligns photorealistic 3D Gaussian Splatting scenes with 3D meshes so robots can be simulated in faithful copies of real spaces.',
        chips: ['3D Gaussian Splatting', 'Meshes', 'Simulation', 'Digital twins'],
      },
      {
        id: 'edge',
        context: 'Nuclea Solutions',
        year: '2026',
        title: 'Edge Perception for Autonomous Stations',
        desc: 'Multi-camera detection, tracking and cross-camera re-identification running in real time on NVIDIA Jetson, streamed to the cloud for remote monitoring.',
        chips: ['Jetson', 'YOLOv8', 'ByteTrack', 'OSNet', 'WebSockets'],
      },
      {
        id: 'pioneer',
        context: 'Mobile robot',
        year: '2025',
        title: 'ROS2 Vision Navigation · Pioneer 3DX',
        desc: 'Real-time obstacle avoidance and visual navigation, including custom ros2_control hardware interfaces.',
        chips: ['C++', 'ROS2', 'ros2_control', 'OpenCV'],
      },
      {
        id: 'tractor',
        context: 'Mobile robot',
        year: '2024',
        title: 'Autonomous Tractor',
        desc: 'Autonomous navigation and low-level motor control on STM32, integrating sensors and actuators over CAN, UART, SPI, I2C and PWM.',
        chips: ['STM32', 'Embedded C', 'CAN bus', 'Motor control'],
      },
    ],
  },
  field: {
    title: 'In the field',
    intro: 'Real hardware, outside the simulator.',
    items: [
      { id: 'vehicle', tag: 'AMR Lab', caption: 'Campus ground vehicle chassis during an outdoor drive test' },
      { id: 'canBoard', tag: 'Electronics', caption: 'Custom CAN-bus control board: RP2040 CAN, relay and OLED status display' },
      { id: 'canEnclosure', tag: 'Electronics', caption: 'The same board installed in its enclosure on the vehicle' },
      { id: 'qcar', tag: 'RoboRacer', caption: 'Quanser QCar with RealSense D435 and LiDAR on the race track' },
    ],
  },
  research: {
    title: 'Publication',
    badge: 'First author',
    paper: 'A Pipeline for Aligning 3D Gaussian Splatting Scenes with 3D Meshes in Robotics Simulations',
    venue: 'IEEE Latin American Robotics Symposium (LARS), 2025',
    note: 'This work connects virtual models with physical environments, which is what sparked my interest in Digital Twins and sim-to-real robotics.',
    pipeline: 'Photos → Structure-from-Motion (COLMAP) → 3DGS + mesh → DBSCAN clustering, Poisson reconstruction and multi-scale ICP alignment → simulator-ready scene.',
    figCaption: 'Results on three real scenes: from the photo to the mesh aligned with the 3DGS scene (blue).',
    cta: 'Read on IEEE Xplore',
  },
  skills: {
    title: 'Toolbox',
    groups: [
      ['Autonomy & Navigation', ['ROS2 (Humble)', 'Nav2', '3D SLAM', 'Localization', 'Path planning', 'Trajectory tracking']],
      ['Perception & Sensors', ['VLP-16 LiDAR', 'RGB-D cameras', 'RTK GPS', 'IMU', 'Sensor fusion', 'Point clouds', 'OpenCV']],
      ['Vehicle Electronics', ['CAN bus', 'Motor control', 'PCB design', 'STM32', 'NVIDIA Jetson', 'UART · SPI · I2C · PWM']],
      ['R&D & Simulation', ['Digital twins', '3D Gaussian Splatting', 'Gazebo', 'Sim-to-real', 'Rapid prototyping', 'Field testing']],
      ['Programming & Tools', ['C++', 'C', 'Python', 'Bash', 'SQL', 'Linux (Ubuntu)', 'Docker', 'Git', 'MATLAB', 'PyTorch']],
    ],
  },
  next: {
    title: "Where I'm heading",
    body: [
      'I want to keep growing in autonomous vehicle technologies and robotics R&D: perception, localization and planning that hold up on real hardware, not only in simulation.',
      "If your team works on autonomous vehicles, field robotics or Digital Twins, I'd love to talk.",
    ],
    goals: [
      ['Roles', 'Autonomous Vehicle Technologies · R&D Engineer'],
      ['Research', 'Perception, 3D SLAM, sim-to-real and Digital Twins'],
      ['Projects', 'Robots tested in real environments, end to end'],
    ],
  },
  contact: {
    title: "Let's build something",
    intro: 'Open to autonomous vehicle, robotics R&D and research collaborations.',
    email: 'Email',
    cv: 'Résumé',
    cvLabel: 'Download PDF',
  },
  footer: 'Built with React · Media from my own robots and experiments',
  ui: { theme: 'Toggle color theme', lang: 'ES', langLabel: 'Ver en español', code: 'View code' },
}

const es = {
  nav: { about: 'sobre mí', experience: 'experiencia', projects: 'proyectos', research: 'investigación', skills: 'skills', contact: 'contacto' },
  hero: {
    status: 'Abierto a roles en Vehículos Autónomos e I+D',
    role: 'Ingeniero en Robótica · Vehículos Autónomos · I+D',
    lede: 'Construyo vehículos terrestres autónomos de punta a punta: desde PCBs de control de motores y electrónica CAN hasta percepción en ROS2, SLAM 3D y planeación de rutas.',
    ctaWork: 'Ver proyectos',
    ctaCv: 'Descargar CV',
    ctaContact: 'Contacto',
    mediaLabel: 'Mapa 3D de SLAM con LiDAR construyéndose a lo largo de un circuito del campus',
    mediaTitle: 'SLAM 3D con LiDAR · AMR Lab',
    mediaCaption: 'Mapa de nube de puntos construido a lo largo de un circuito del campus. Rosa: trayectoria SLAM · punteado: ground truth RTK-GPS.',
  },
  stats: [
    { k: 'IEEE LARS 2025', v: 'Paper con revisión por pares · autor principal' },
    { k: 'VLP-16 · RTK GPS', v: 'Fusión de sensores para SLAM 3D' },
    { k: 'CAN maestro–esclavo', v: 'PCBs propias de control de motores' },
    { k: 'NVIDIA Jetson', v: 'Percepción en tiempo real en el edge' },
  ],
  about: {
    title: 'Hardware, software y todo lo de en medio',
    photoAlt: 'Alfonso en la ceremonia de graduación del Tec de Monterrey, Estadio Borregos',
    photoCaption: 'Generación 2026 · Tec de Monterrey',
    body: [
      'Me gradué del Tecnológico de Monterrey como Ingeniero en Robótica y Sistemas Digitales. Lo que más disfruto es entender un sistema robótico completo: sensores y electrónica, firmware, localización, planeación y toma de decisiones.',
      'He construido un stack de navegación en ROS2 para un vehículo de carga/pasajeros en campus, un sistema de percepción en tiempo real sobre GPUs embebidas y la electrónica CAN que mantiene sincronizada una tracción. Hoy además desarrollo software full-stack en producción, lo que me enseñó qué hace falta para que un sistema siga funcionando fuera del laboratorio.',
    ],
    facts: [
      ['Carrera', 'Ing. en Robótica y Sistemas Digitales, Tec de Monterrey · Promedio 90/100'],
      ['Ahora', 'Junior Full Stack Engineer en Crossdock'],
      ['Enfoque', 'Navegación autónoma, SLAM 3D, fusión de sensores, control embebido'],
      ['Idiomas', 'Español (nativo) · Inglés (B2)'],
      ['Ubicación', 'Nuevo León, México'],
    ],
  },
  experience: {
    title: 'Experiencia',
    items: [
      {
        org: 'Crossdock',
        role: 'Junior Full Stack Engineer',
        date: 'Sep 2026 – Actual',
        place: 'San Pedro Garza García, N.L.',
        current: true,
        points: [
          'Desarrollo y mantengo aplicaciones full-stack y APIs REST para operaciones internas basadas en datos.',
          'Implemento flujos de automatización e integraciones con IA/LLMs para digitalizar y optimizar procesos operativos.',
          'Resuelvo incidencias en producción y mejoro rendimiento y confiabilidad.',
        ],
        tags: ['REST APIs', 'Automatización', 'IA/LLM', 'Git'],
      },
      {
        org: 'Nuclea Solutions',
        role: 'Robotics & Edge AI Engineer Intern, Percepción Autónoma',
        date: 'Feb 2026 – Jul 2026',
        place: 'Remoto · México',
        points: [
          'Desarrollé el sistema de percepción en tiempo real para estaciones de vigilancia autónomas sobre NVIDIA Jetson: integración multicámara, detección con YOLOv8, tracking multiobjeto con ByteTrack y re-identificación entre cámaras con OSNet.',
          'Optimicé la inferencia en el dispositivo y la orquestación de servicios para operación continua, y construí el enlace edge-cloud (REST, WebSockets, PostgreSQL) para monitoreo y telemetría remota.',
        ],
        tags: ['Jetson', 'YOLOv8', 'ByteTrack', 'OSNet', 'PostgreSQL'],
      },
      {
        org: 'AMR Lab · Tec de Monterrey',
        role: 'Engineering Intern, Vehículos Autónomos y Percepción',
        date: 'Ago 2025 – Jul 2026',
        place: 'Puebla, México',
        points: [
          'Construí un sistema de navegación autónoma end-to-end en ROS2 para un vehículo de carga/pasajeros en campus, en entornos mixtos interior–exterior; también trabajé con Pioneer 3DX y PuzzleBot.',
          'Diseñé un pipeline de fusión de sensores (LiDAR Velodyne VLP-16, visión, RTK GPS) que alimenta un stack de SLAM 3D para mapeo, localización, planeación y seguimiento en tiempo real.',
          'Diseñé PCBs de control de motores con arquitectura CAN maestro–esclavo para sincronizar la tracción con cargas variables.',
        ],
        tags: ['ROS2', 'C/C++', 'SLAM 3D', 'VLP-16', 'CAN bus', 'PCB'],
      },
      {
        org: 'Sin Miedo a la Corriente (SMALC)',
        role: 'Instructor de Robótica',
        date: 'Ago 2023 – Ago 2025',
        place: 'Monterrey, México',
        points: ['Enseñé robótica, programación y electrónica con proyectos prácticos de diseño, construcción y prueba.'],
        tags: ['Docencia', 'Electrónica'],
      },
    ],
  },
  projects: {
    title: 'Proyectos destacados',
    items: [
      {
        feature: true,
        id: 'campus',
        context: 'AMR Lab · Tec de Monterrey',
        year: '2025 – 2026',
        title: 'Vehículo Terrestre Autónomo de Campus',
        desc: 'Stack completo de autonomía para un vehículo de carga/pasajeros que circula por zonas interiores y exteriores del campus, con un ciclo de trabajo cercano al de un tractor de arrastre industrial.',
        points: [
          'Navegación en ROS2: localización, planeación de rutas y seguimiento de trayectorias',
          'Fusión de Velodyne VLP-16, cámaras y RTK GPS en un stack de SLAM 3D',
          'PCBs propias de control de motores en red CAN maestro–esclavo',
          'Operación autónoma estable con cargas variables',
        ],
        chips: ['ROS2 Humble', 'Nav2', 'SLAM 3D', 'VLP-16', 'RTK GPS', 'CAN bus', 'Diseño PCB'],
        caption: 'Mission control: trayectoria RTK-GPS sobre el mapa satelital del campus',
      },
      {
        id: 'roboracer',
        feature: true,
        context: 'Tec de Monterrey · Bloque de integración',
        year: '2026',
        title: 'RoboRacer · QCar Autónomo',
        desc: 'Percepción, planeación y control integrados en tiempo real en un Quanser QCar a escala 1:10 con NVIDIA Jetson. El carro sigue el carril por visión, detecta obstáculos y los rodea sin chocar.',
        points: [
          'Detección de carril con vista de pájaro (BEV) y ajuste polinomial',
          'Fusión visión–LiDAR que alimenta una máquina de estados de evasión',
          'Pure Pursuit adaptativo con lookahead dinámico a 50 Hz',
          'Gemelo en Gazebo Harmonic: time-trials por waypoints y evasión con campos de potencial',
        ],
        chips: ['ROS 2 Jazzy', 'Gazebo Harmonic', 'Pure Pursuit', 'RealSense D435', 'LiDAR', 'Jetson'],
        caption: 'QCar físico: seguimiento de carril y evasión de obstáculos',
      },
      {
        id: 'puzzlebot',
        feature: true,
        context: 'Manchester Robotics · Tec de Monterrey',
        year: '2026',
        title: 'PuzzleBot · Navegación por Waypoints',
        desc: 'Navegación autónoma del robot diferencial PuzzleBot en ROS2 Humble: se localiza con marcadores ArUco, evita paredes con LiDAR y recorre una secuencia de waypoints dentro de un laberinto.',
        points: [
          'Localización con EKF fusionando odometría y detecciones de marcadores ArUco',
          'Evasión de obstáculos con LiDAR mientras sigue cada waypoint',
          'Validado en Gazebo y visualizado en vivo en RViz',
        ],
        chips: ['ROS2 Humble', 'Gazebo', 'EKF', 'ArUco', 'LiDAR', 'Python'],
        caption: 'Gazebo (izquierda) y RViz (derecha): pose, ruta, marcadores ArUco y LiDAR',
      },
      {
        id: 'realtosim',
        feature: true,
        context: 'IEEE LARS 2025',
        year: '2025',
        title: 'Alineación Real-to-Sim',
        desc: 'Un pipeline que alinea escenas fotorrealistas de 3D Gaussian Splatting con mallas 3D para simular robots en copias fieles de espacios reales.',
        chips: ['3D Gaussian Splatting', 'Mallas 3D', 'Simulación', 'Gemelos digitales'],
      },
      {
        id: 'edge',
        context: 'Nuclea Solutions',
        year: '2026',
        title: 'Percepción en el Edge para Estaciones Autónomas',
        desc: 'Detección, tracking y re-identificación entre cámaras en tiempo real sobre NVIDIA Jetson, con enlace a la nube para monitoreo remoto.',
        chips: ['Jetson', 'YOLOv8', 'ByteTrack', 'OSNet', 'WebSockets'],
      },
      {
        id: 'pioneer',
        context: 'Robot móvil',
        year: '2025',
        title: 'Navegación Visual ROS2 · Pioneer 3DX',
        desc: 'Evasión de obstáculos y navegación visual en tiempo real, incluyendo interfaces de hardware propias en ros2_control.',
        chips: ['C++', 'ROS2', 'ros2_control', 'OpenCV'],
      },
      {
        id: 'tractor',
        context: 'Robot móvil',
        year: '2024',
        title: 'Tractor Autónomo',
        desc: 'Navegación autónoma y control de motores de bajo nivel en STM32, integrando sensores y actuadores por CAN, UART, SPI, I2C y PWM.',
        chips: ['STM32', 'C embebido', 'CAN bus', 'Control de motores'],
      },
    ],
  },
  field: {
    title: 'En campo',
    intro: 'Hardware real, fuera del simulador.',
    items: [
      { id: 'vehicle', tag: 'AMR Lab', caption: 'Chasis del vehículo terrestre del campus en una prueba de manejo en exterior' },
      { id: 'canBoard', tag: 'Electrónica', caption: 'Tarjeta de control CAN-bus propia: RP2040 CAN, relevador y pantalla OLED de estado' },
      { id: 'canEnclosure', tag: 'Electrónica', caption: 'La misma tarjeta instalada en su gabinete dentro del vehículo' },
      { id: 'qcar', tag: 'RoboRacer', caption: 'Quanser QCar con RealSense D435 y LiDAR en la pista de carreras' },
    ],
  },
  research: {
    title: 'Publicación',
    badge: 'Autor principal',
    paper: 'A Pipeline for Aligning 3D Gaussian Splatting Scenes with 3D Meshes in Robotics Simulations',
    venue: 'IEEE Latin American Robotics Symposium (LARS), 2025',
    note: 'Este trabajo conecta modelos virtuales con entornos físicos, y fue lo que despertó mi interés por los Gemelos Digitales y la robótica sim-to-real.',
    pipeline: 'Fotos → Structure-from-Motion (COLMAP) → 3DGS + malla → clustering DBSCAN, reconstrucción Poisson y alineación ICP multiescala → escena lista para simular.',
    figCaption: 'Resultados en tres escenas reales: de la foto a la malla alineada con la escena 3DGS (azul).',
    cta: 'Leer en IEEE Xplore',
  },
  skills: {
    title: 'Herramientas',
    groups: [
      ['Autonomía y Navegación', ['ROS2 (Humble)', 'Nav2', 'SLAM 3D', 'Localización', 'Planeación de rutas', 'Seguimiento de trayectorias']],
      ['Percepción y Sensores', ['LiDAR VLP-16', 'Cámaras RGB-D', 'RTK GPS', 'IMU', 'Fusión de sensores', 'Nubes de puntos', 'OpenCV']],
      ['Electrónica Vehicular', ['CAN bus', 'Control de motores', 'Diseño PCB', 'STM32', 'NVIDIA Jetson', 'UART · SPI · I2C · PWM']],
      ['I+D y Simulación', ['Gemelos digitales', '3D Gaussian Splatting', 'Gazebo', 'Sim-to-real', 'Prototipado rápido', 'Pruebas de campo']],
      ['Programación y Herramientas', ['C++', 'C', 'Python', 'Bash', 'SQL', 'Linux (Ubuntu)', 'Docker', 'Git', 'MATLAB', 'PyTorch']],
    ],
  },
  next: {
    title: 'Hacia dónde voy',
    body: [
      'Quiero seguir creciendo en tecnologías de vehículos autónomos e I+D en robótica: percepción, localización y planeación que funcionen en hardware real, no solo en simulación.',
      'Si tu equipo trabaja en vehículos autónomos, robótica de campo o Gemelos Digitales, me encantaría platicar.',
    ],
    goals: [
      ['Roles', 'Autonomous Vehicle Technologies · R&D Engineer'],
      ['Investigación', 'Percepción, SLAM 3D, sim-to-real y Gemelos Digitales'],
      ['Proyectos', 'Robots probados en entornos reales, de punta a punta'],
    ],
  },
  contact: {
    title: 'Construyamos algo',
    intro: 'Abierto a roles en vehículos autónomos, I+D en robótica y colaboraciones de investigación.',
    email: 'Correo',
    cv: 'Currículum',
    cvLabel: 'Descargar PDF',
  },
  footer: 'Hecho con React · Videos de mis propios robots y experimentos',
  ui: { theme: 'Cambiar tema de color', lang: 'EN', langLabel: 'View in English', code: 'Ver código' },
}

export const content = { en, es }
