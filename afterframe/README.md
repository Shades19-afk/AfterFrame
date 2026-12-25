# AFTERFRAME.

**From final master to the world.** A local-first release tracker and launch-asset studio for a small film or music team. Built as a focused creative assessment, not a full production-management platform.

## Run locally

From the directory containing this README, use Node.js 18 or newer. No installation step, API keys or account are required.

```bash
npm run dev
```

Open **http://localhost:4173** in desktop Chrome or Edge. Do not open `index.html` using a `file://` URL, because browser storage and sample file loading may be restricted there. Use `npm run check` to check JavaScript syntax. An alternative static server is `python -m http.server 4173`.

## Demo in 60–90 seconds

1. Open **Residual Frequencies** from the release desk. It is intentionally blocked because the supplied banner is landscape.
2. Open **Preflight**. The real inspection reports the image dimensions; the audio and credits pass.
3. Click **Use square cover**. The included image is read by the browser and the status becomes **Ready**.
4. Open **Cut teaser**, move the excerpt slider to your preferred start, and preview the cut.
5. Click **Cut teaser**. The app captures a 15-second 720×1280 video with the actual audio and live waveform. Keep the tab visible during recording. Play the completed video or download it. Browser support determines MP4 or WebM.
6. Close the inspector and check the upcoming/past filters. You can create your own release, upload local files, edit it, mark it as released, and delete it.

## Scope and decisions

- **Tracker:** upcoming, past and all releases; title/artist search; status and type filters; create, edit, delete, and manual publication tracking.
- **Preflight:** decoded image dimensions and audio duration, plus video metadata and a readable first frame. A title, type and valid local calendar date are required to save. Artist is optional. Nonblank credits are required for Ready. Ready is computed rather than manually selected. A released record is historical until unmarked or its assets are replaced. These are intentionally simple internal studio rules, not platform compliance guarantees.
- **Teaser:** one carefully designed vertical template for songs only. Canvas renders a slow cover zoom, animated title/date and real FFT-driven waveform; Web Audio plays the selected excerpt with short fades; MediaRecorder records both video and sound. No film trailer generation, AI API or automatic platform publishing.
- **Storage:** release metadata in localStorage, file blobs in IndexedDB. If blob storage fails, the file is usable for the session and the app warns the user. If a blob is missing when reopening, it is removed from the active release record. Users should retain original files.
- **Design:** warm paper-like editorial shell, compact release table, cinematic artwork, focused inspector and dark vertical teaser. Responsive phone-width layout. Keyboard search via Ctrl/Cmd+K; Escape closes dialogs.

## File checks

To bound memory and storage use, the limits are 25 MiB and 50 megapixels for artwork, 150 MiB and 20 minutes for audio, and 512 MiB for video. Browser codec support and free memory still matter. A rejected file leaves the previous asset in place. A readable file that misses a studio threshold replaces the old asset and updates readiness immediately.

- Songs need square artwork at least 1,000 px across and at least 15 seconds of decoded audio.
- Films need artwork at least 1,000 × 560 px with an aspect ratio of 1.6 or wider, and video at least 640 px wide with a finite positive duration. Preflight does not scan every frame for damage.
- Production credits are checked for nonempty text. Attribution and rights require human review.

## Deployment

The app is static: publish `index.html`, `style.css`, `app.js` and the complete `assets/` directory together at the site root. No install, build command, server process or URL rewrites are needed. The included `vercel.json` disables install/build steps and publishes this directory directly. All app and asset URLs are relative, so they work from the Vercel HTTPS origin and from a hosted subdirectory URL with its trailing slash.

### GitHub and Vercel

1. Create an empty GitHub repository; do not initialize it with a README, license or `.gitignore`.
2. From the parent directory of `afterframe`, review `git status`, then run:

   ```bash
   git add .gitignore afterframe
   git commit -m "Prepare AFTERFRAME for deployment"
   git remote add origin https://github.com/USERNAME/REPOSITORY.git
   git push -u origin main
   ```

   Replace `USERNAME` and `REPOSITORY` with the GitHub account and repository names. The root `.gitignore` excludes QA captures and temporary outputs while keeping the complete production app and its assets.
3. In Vercel, import that GitHub repository and set **Root Directory** to `afterframe`. Use the **Other** framework preset. The checked-in `vercel.json` sets the install and build commands to none and the output directory to `.`.
4. Deploy, then open the HTTPS URL in a fresh browser profile and repeat the demo. Local records and uploads belong to the browser origin; they are not synchronized between users or hostnames.

If using the supplied static ZIP instead, extract its contents directly into the publish directory. Use standard MIME types and enable byte ranges for media.

Open the hosted URL in a fresh browser profile and repeat the demo. Local records and uploads belong to their browser origin. Changing hostname, protocol or port starts a separate workspace.

## Browser support and limitations

Desktop Chromium is recommended for video creation. Preview and export depend on browser support for Canvas capture, Web Audio, supported input codecs and MediaRecorder. Recording runs in real time; switching away during recording cancels the cut. MediaRecorder timing can vary by a few frames. Mobile export is not guaranteed. A WebM export may need conversion to MP4 in some editing apps. Copyright, AI disclosure and third-party platform rules require human review. All included release records are fictional, with procedural demo artwork and an original synthetic audio sample. There is no shared workspace, synchronization, real distribution or account system. The Latin subsets of DM Sans, Manrope and IBM Plex Mono are served locally. Their licenses are in assets/.

## Before submitting

- [ ] Run `npm run check` and open the local site in Chrome/Edge.
- [ ] Test create/edit/delete, filtering, actual file uploads, and reload persistence.
- [ ] Test a blocked release becoming ready, preview with sound, export and playback.
- [ ] Check at a phone-width viewport and on a real phone if available.
- [ ] Deploy and repeat the core demo on the public URL.
- [ ] Review the source and explain the decisions in your own words. Do not claim external publishing, production compliance, or features that are not implemented.

## Validation performed

Headless desktop Chrome 159 ran the app over localhost with real localStorage and IndexedDB. Checks included date rollover, filters, record changes, uploads, reloads, missing files, recording interruptions and repeated downloads. The static files also loaded at a local subdirectory URL. Browser viewport checks covered 390, 768, 1440 and 1920 px. Physical devices, public hosting and browsers other than Chrome remain unverified.

The test uploaded the bundled square artwork and 36-second WAV through the file inputs. Two downloaded MP4s from different start positions contained 720 × 1280 H.264 video and stereo AAC audio. FFprobe measured 15.039 and 15.042 seconds. Audio comparison against the uploaded WAV confirmed both selected excerpts within about 20 ms.
