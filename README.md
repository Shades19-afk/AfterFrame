# AFTERFRAME — Studio Edition

**Track. Validate. Launch.** AFTERFRAME is a local-first release tracker and teaser studio for small film and music teams. It helps a team organize releases, inspect local artwork and masters, and create a short vertical teaser without uploading files to a service.

## Screenshots

<p><img src="afterframe/screenshots/release-desk.png" alt="Desktop release desk with the release slate, status and preflight overview" width="960"></p>

<p><img src="afterframe/screenshots/preflight.png" alt="Preflight view comparing the supplied landscape art with the square cover requirement" width="960"></p>

<p><img src="afterframe/screenshots/teaser-studio.png" alt="Teaser Studio with a vertical preview, audio waveform and excerpt selection" width="960"></p>

<p><img src="afterframe/screenshots/mobile-release-desk.png" alt="Responsive release desk on a phone-sized viewport" width="390"></p>

## Features

- **Release desk:** upcoming, past and all releases; search by title, artist or ID; filter by type and status; create, edit and delete records; mark releases manually.
- **Preflight:** inspect artwork dimensions, audio duration, video dimensions and duration, and nonempty production credits. Readiness is derived from these three checks rather than selected manually.
- **Teaser Studio:** for ready songs, choose a 15-second excerpt using the waveform selection or keyboard controls, preview the cut, then export a 720 × 1280 video with the selected audio.
- **Sample workspace:** fictional records and locally bundled artwork, audio and video guide the first run. The blocked sample song demonstrates preflight and the sample-cover fix.
- **Keyboard and motion support:** Ctrl/Cmd+K focuses release search; Escape closes the inspector. Excerpt selection supports arrow keys (0.1-second steps) and Shift+arrow keys (1-second steps). Motion respects `prefers-reduced-motion`.

## Architecture

AFTERFRAME is a framework-free static application:

- `afterframe/index.html` is the document shell; it loads `style.css` and `app.js`.
- `afterframe/app.js` renders the release desk and inspector and owns the client-side validation, browser storage, waveform and teaser recording workflows.
- `afterframe/assets/` contains all sample media, icons, local fonts and their license texts. The app uses relative asset paths and has no remote runtime dependencies.
- `scripts/dev-server.mjs` serves the app locally for development and smoke checks. It sits outside Vercel's `afterframe` project root and is not a production route.

Release metadata is stored in `localStorage`; uploaded file blobs use IndexedDB where available. No account, API, server upload, synchronization or distribution integration is included. Storage is scoped to the browser origin.

## Design rationale

The interface combines a warm, printed-catalog release desk with a dark screening workspace for preflight and teaser editing. The release table stays information-dense and scannable; the inspector gives each task a focused space. Coral marks active emphasis and required action, while status colors remain restrained. Local sans-serif and mono fonts support clear hierarchy, and the teaser uses the bundled display face for its date card. Motion marks transitions and progress, with reduced-motion preferences honored.

## Run locally

Use Node.js 18 or newer. From the repository root:

```bash
npm --prefix afterframe run dev
```

Open <http://localhost:4173> in desktop Chrome or Edge. No `npm install`, API keys or account are required. Do not open `index.html` with a `file://` URL; browser storage and sample file loading may be restricted there.

```bash
npm --prefix afterframe run check
```

This checks the syntax of `afterframe/app.js` and the local development server. An alternative is to run `python -m http.server 4173 --directory afterframe` from the repository root.

## Guided demo

1. Open **Residual Frequencies** and choose **Preflight**. Its bundled landscape artwork intentionally fails the song cover check; the audio and credits pass.
2. Choose **Use sample cover**. The app inspects the bundled square artwork and the release becomes ready.
3. Open **Teaser Studio**. Drag the highlighted window across the waveform, or move it with the arrow keys. Preview the excerpt.
4. Choose **Export teaser**. Recording takes 15 seconds in real time; keep the tab visible. Play or download the resulting MP4 or WebM, depending on browser support.
5. Try the release filters, search, create/edit flows and **How it works** guide.

## Preflight rules and file limits

File-size limits are 25 MiB for artwork, 150 MiB for audio and 512 MiB for video. Artwork is limited to 50 megapixels; audio is limited to 20 minutes.

- Songs require square artwork at least 1,000 × 1,000 px and audio at least 15 seconds long.
- Films require landscape artwork at least 1,000 × 560 px with a ratio of at least 1.6:1, and readable video at least 640 px wide with a positive finite duration.
- All releases require a title, type, valid local date and nonempty production credits. Artist is optional.
- Preflight reads metadata and a readable video frame; it does not scan every frame or establish ownership, attribution, rights or platform compliance.

A rejected file leaves the previous asset in place. A readable asset that does not meet a studio threshold can replace the previous one and update readiness. Keep original files; browser storage can be cleared or run out of space.

## Production deployment

The app is hosted as static files. In Vercel, import the GitHub repository and set **Root Directory** to `afterframe` with the **Other** framework preset. [`afterframe/vercel.json`](afterframe/vercel.json) sets `framework` to `null` (no framework preset), disables install and build commands, and publishes `.` directly. No environment variables, server process or URL rewrites are needed. Vercel serves the site over HTTPS; app and asset paths are relative.

Changing browser origin (hostname, protocol or port) starts a separate local workspace. Existing records and uploads do not sync between devices.

## Assets and licenses

DM Sans, Manrope, Big Shoulders and IBM Plex Mono are served locally from `afterframe/assets/`. The font license texts are included alongside the fonts; each is under the SIL Open Font License 1.1. The bundled sample records are fictional; the demo audio is an original synthetic sample. Review rights and attribution for any files you add.

## Known limitations

- Teaser creation is one vertical template for songs, not a general film-trailer editor. There is no AI generation or automatic publishing.
- Export depends on Canvas capture, Web Audio, input codec support and `MediaRecorder`. Desktop Chromium is recommended; mobile export is not guaranteed. WebM may need conversion for some editing software.
- Export runs in real time and can be interrupted if the tab is hidden or the browser stops recording. MediaRecorder timing and output format vary by browser.
- The three preflight checks are internal studio rules, not guarantees of rights clearance, media integrity or third-party platform acceptance.
- Data is local to one browser origin. There is no shared workspace, account system, backup service or synchronization.
