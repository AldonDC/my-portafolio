# Alfonso Solís Díaz · Robotics Engineer

[![CI](https://github.com/AldonDC/my-portafolio/actions/workflows/ci.yml/badge.svg)](https://github.com/AldonDC/my-portafolio/actions/workflows/ci.yml)

Personal website and portfolio. Robotics engineer focused on autonomous ground vehicles: ROS2, 3D SLAM, sensor fusion, CAN-bus electronics and embedded perception. First author, IEEE LARS 2025.

![Portfolio preview](docs/preview.jpg)

## Highlights

- **Real footage, not mockups**: 3D LiDAR SLAM mapping, an RTK-GPS mission control, a physical QCar run, PuzzleBot navigation in Gazebo/RViz and field-test photos.
- **Bilingual (EN/ES)**: picks the browser language and remembers the choice.
- **Light/dark theme** with a circular reveal transition (View Transitions API).
- **Accessible and light**: respects `prefers-reduced-motion`, videos play only while on screen, missing images degrade gracefully, no UI framework.

## Tech stack

React 19 · Vite 6 · plain CSS (design tokens, no framework) · [Simple Icons](https://simpleicons.org) and [Lucide](https://lucide.dev) for skill icons · GitHub Actions CI · Vercel hosting.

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
  App.jsx              page layout and sections
  components/
    Video.jsx          muted looping clip, plays only on screen
    Section.jsx        numbered section with scroll reveal
    Photo.jsx          image that renders only once it loads
    SkillIcon.jsx      brand logos and concept icons for the skills grid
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
- `heroMedia`, `projectMedia`, `galleryMedia`: which video or image each section shows.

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

© Alfonso Solís Díaz. Source code is shared for reference; photos, videos and the CV are not licensed for reuse.
