# AFTERFRAME — Studio Edition

[Open the live app](https://after-frame-six.vercel.app/) · Plan song and film releases, check local media and cut a 15-second vertical song teaser in the browser.

![Release Desk in Gallery view](afterframe/screenshots/gallery.png)

## Workflow

- **Release Desk** tracks upcoming, overdue and released projects. Gallery, List and Calendar share the same search and filters. The desk opens in light mode and remembers your theme choice.
- **Gallery** is the default view. The first matching release fills the lead poster. Select its artwork for release details, use the check button to open Preflight or press Play to listen while browsing.
- **Studio Radio** plays the sample tracks and your uploaded song masters. Select the waveform in the header to expand the player, choose a track, seek or adjust the volume. Minimize it or press **Escape** to keep listening as you work. Teaser previews, recording and exported video playback pause the radio. Resume it when you're ready.
- The title sequence plays once per tab session. Click, tap or press **Escape** to skip it. Your system's reduced motion setting disables the introduction and animated transitions.
- **Preflight** checks artwork dimensions, playable media duration and credits. To try it, open *Residual Frequencies* and choose **Use sample cover**.
- **Teaser Studio** uses the cover and a waveform from the song. Drag the selection or use the arrow keys, preview the cut and export a 720 × 1280 video with audio.

Sample dates are set on first use. **How it works → Reset sample releases** restores the samples after confirmation, keeping your own releases and uploads.

<details>
<summary>List, Calendar, Preflight, Teaser Studio and mobile screenshots</summary>

![Release Desk in List view](afterframe/screenshots/release-desk.png)
![Monthly calendar in dark mode](afterframe/screenshots/calendar-dark.png)
![Preflight artwork comparison](afterframe/screenshots/preflight.png)
![Teaser Studio preview and waveform](afterframe/screenshots/teaser-studio.png)
<img src="afterframe/screenshots/mobile-release-desk.png" alt="Mobile Release Desk" width="330"> <img src="afterframe/screenshots/mobile-calendar.png" alt="Mobile calendar and agenda" width="330">

</details>

## Run locally

From the repository root with Node.js 18 or newer, run the following. No install or build step is required.

```sh
npm --prefix afterframe run dev
```

Open [localhost:4173](http://localhost:4173/). Run `npm --prefix afterframe run check` for syntax checks.

For static hosting, serve `afterframe/` over HTTPS. On Vercel select **Other** and set the root directory to `afterframe`. The included [configuration](afterframe/vercel.json) handles the rest.

## Limits

- Records use localStorage and uploads use IndexedDB. Each browser and origin has separate storage. Keep originals and backups.
- Preflight checks studio requirements. It cannot establish rights, detect every damaged frame or guarantee platform acceptance.
- Export runs in real time. Keep the tab visible. Desktop Chromium is recommended. Browser codecs and MediaRecorder support determine MP4 or WebM availability, particularly on mobile.

## Credits

AI tools including Codex assisted with implementation, interface refinement, testing and documentation. The sample releases are fictional. The bundled synthetic demo track is original. Font licenses are included in [assets](afterframe/assets/).
