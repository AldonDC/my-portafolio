# Alfonso Solís Díaz · Robotics Engineer

[![CI](https://github.com/AldonDC/my-portafolio/actions/workflows/ci.yml/badge.svg)](https://github.com/AldonDC/my-portafolio/actions/workflows/ci.yml)

Personal website and portfolio. Robotics engineer focused on autonomous ground vehicles: ROS2, 3D SLAM, sensor fusion, CAN-bus electronics and embedded perception. First author, IEEE LARS 2025. Incoming MSc student in Mechanical Engineering, University of Alberta (January 2027).

![Portfolio preview](docs/preview.jpg)

## Highlights

- **Live LiDAR hero**: a simulated vehicle drives a campus loop and maps it as a 3D point cloud, with a PuzzleBot behind it and a drone ahead, in plain WebGL with no 3D library. Drag to look around; falls back to a still image without WebGL.
- **Drone simulation**: interactive recreation of the DJI Tello ground station. The drone plans with A* around virtual obstacles in a closed room and replans when you click to add one.
- **Lab**: three interactive demos, loaded apart so they never delay the page.
  - *Drive an AMR*: set goals or drop obstacles; the vehicle maps with a simulated LiDAR, plans with Hybrid A* and follows the route with Pure Pursuit. Five linked blocks show what each stage computes.
  - *Digital twin*: the scale tractor's real run next to a 3D model driven by the pose measured in the video.
  - *Take the AMR apart*: simplified 3D model of the campus vehicle in eight groups of parts.
- **Robot fleet**: seven robots as rotating point clouds, each linked to its project.
- **Projects**: filters by topic, featured work (AMR vehicle, its control board, edge perception, Tello, John Deere tractor), and a detail view with every photo and clip of each project. Projects without footage show an animated recreation, always labelled as such.
- **Real footage**: 3D LiDAR SLAM mapping, an RTK-GPS mission control, a physical QCar run, PuzzleBot navigation in Gazebo/RViz and field-test photos.
- **Bilingual (EN/ES)**: picks the browser language and remembers the choice.
- **Light/dark theme** with a circular reveal transition (View Transitions API).
- **Made for phones too**: tab bar within thumb reach, foldable details, edge-to-edge project pictures, full-screen project view, and simulators that follow the robot.
- **Motion with a purpose**: titles and pictures are uncovered by a LiDAR-like sweep, and a small vehicle drives along the career timeline as you scroll. It all stays still with reduced motion.
- **Accessible and light**: respects `prefers-reduced-motion`, videos play only while on screen, missing images degrade gracefully, no UI framework.

## Tech stack

React 19 · Vite 6 · plain WebGL · plain CSS (design tokens, no framework) · [Simple Icons](https://simpleicons.org) and [Lucide](https://lucide.dev) for skill icons · GitHub Actions CI · Vercel hosting.

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve dist/ locally
```

## Project structure

```
src/
  data.js              all content (EN/ES), links and media wiring
  useCanvas.js         hook: canvas that only animates while on screen
  robots.js            point-cloud robot models, shared by the hero and the fleet
  autonomy.js          AMR simulator: LiDAR mapping, Hybrid A*, Pure Pursuit
  mesh.js              small solid-mesh WebGL renderer
  useStage.js          hook: draggable WebGL view that only animates while on screen
  tractorRun.json      tractor pose measured from the video
  rescueMap.js         map saved in the RoboCup Rescue simulation
  map.js               dotted map of North America (from Natural Earth, public domain)
  App.jsx              page layout and sections
  components/
    LidarScene.jsx     WebGL point-cloud scene behind the hero
    Lab.jsx            interactive demos: NavSim, Twin and Exploded
    NavSim.jsx         playable AMR and its live autonomy stack
    Twin.jsx           tractor video and its digital twin, on the same clock
    Exploded.jsx       3D AMR that comes apart
    OnView.jsx         mounts its content when it is about to be seen
    Progress.jsx       robot that drives along the menu as you scroll
    Trail.jsx          route with stops that the vehicle drives with the scroll
    Rover.jsx          the small vehicle, seen from above
    Dock.jsx           tab bar for phones
    More.jsx           details that fold on phones
    Count.jsx          numbers that count up
    DroneSim.jsx       DJI Tello obstacle-avoidance recreation (canvas)
    Projects.jsx       filters, featured projects, grid and detail dialog
    MiniSim.jsx        animated recreations: QCar 2, Pioneer, RoboCup Rescue, electronics diagrams
    RobotView.jsx      one rotating point-cloud robot (canvas)
    Tags.jsx           list of technology tags
    Fleet.jsx          row of robots that link to their projects
    NextStop.jsx       Monterrey to Edmonton map and the path from Tec to UAlberta
    Video.jsx          muted looping clip, plays only on screen
    Section.jsx        titled page section
    Photo.jsx          image that renders only once it loads
    SkillIcon.jsx      brand logos and concept icons for the skills grid
  motion.js            shared scroll loop, entrances and active section
  styles.css           design tokens, light/dark themes, responsive layout
public/
  img/                 web-optimized photos (profile, gallery, projects, paper)
  media/               web-optimized looping videos (.mp4) + poster frames
docs/                  README assets
.github/workflows/     CI: install and build on every push and PR
```

## Editing content

Everything visible on the page lives in [`src/data.js`](src/data.js):

- `links`: email, LinkedIn, GitHub, CV and DOI. An empty string hides that link (the CV button and card disappear while `cv` is empty).
- `content.en` / `content.es`: all text, in both languages.
- `projectMedia`: filter tags, repository and media of each project. The first item is the cover; the rest shows in the detail view, captioned by `shots`.

### Adding media

Keep originals in `source-media/` (git-ignored) and commit only web-optimized copies:

```bash
# video: mute, H.264, fast start, plus a poster frame
ffmpeg -nostdin -i source-media/clip.mp4 -vf "fps=30,scale=960:-2" \
  -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -an public/media/clip.mp4
ffmpeg -nostdin -ss 1 -i public/media/clip.mp4 -frames:v 1 -q:v 4 public/media/clip.jpg

# photo: max 1000 px, ~75% JPEG
sips -Z 1000 -s format jpeg -s formatOptions 76 source-media/photo.jpeg --out public/img/gallery/photo.jpg
```

## Deployment

Hosted on **Vercel**, connected to this repository:

- every push to `main` deploys to production,
- every pull request gets its own preview URL.

Vercel detects Vite automatically (build `npm run build`, output `dist`). GitHub Actions runs the same build on every push and PR, so a broken build never reaches production unnoticed.

## Credits

Projects shown were developed at Tecnológico de Monterrey (AMR Lab, RoboRacer, Manchester Robotics block) together with teammates and advisors. Publication: *A Pipeline for Aligning 3D Gaussian Splatting Scenes with 3D Meshes in Robotics Simulations*, IEEE LARS 2025, [DOI 10.1109/LARS69345.2025.11272964](https://doi.org/10.1109/LARS69345.2025.11272964).

The University of Alberta logo belongs to the university and only identifies the program.

© Alfonso Solís Díaz. Source code is shared for reference; photos, videos and the CV are not licensed for reuse.
