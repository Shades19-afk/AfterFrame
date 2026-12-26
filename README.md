# AFTERFRAME v2.0 — Chromatic Creative Studio

[Open AFTERFRAME](https://after-frame-six.vercel.app/) to plan a song or film, review the artwork and master, and cut a 15-second vertical song teaser. Releases and uploaded media stay in your browser.

![Release Desk showing the lead cover in Porcelain](afterframe/screenshots/gallery.png)

## Take a first pass

1. Open *Residual Frequencies* in Gallery and choose **Preflight**. Try **Use sample cover** to see how the artwork check changes readiness.
2. Open **Teaser Studio**. Drag the selection or use the arrow keys to move by 0.1 seconds. Hold Shift for 1-second steps. Preview the excerpt, then export, play or download the 720 × 1280 video with audio.
3. Return to the desk. **New release** creates your own entry. Gallery, List and Calendar share search, filters and release periods. Marking a release as released only updates your local catalog.

## Atmospheres

Select the round swatch in the header. Choose Porcelain, Obsidian, Aurora, Opal, Black Cherry or Holographic. Use the arrow keys to move between swatches, Enter to select or Escape to dismiss. The first visit opens in Porcelain. Returning visitors keep their choice, including an equivalent atmosphere for a previous light or dark preference. The palette leaves cover files and teaser rendering unchanged.

## Studio Radio

![Studio Radio in Aurora with a live waveform and record spectrum](afterframe/screenshots/studio-radio.png)

Press the small vinyl to play or pause. Select **Studio Radio** or **Radio** to expand the player and change tracks, seek or adjust volume. Minimize or press Escape to keep listening across workspaces. Radio plays bundled samples and your uploaded song masters. Teaser playback, recording and exported video playback pause the radio. Resume it manually when ready.

The header equalizer and the listening room draw from a single Web Audio analyser. Aurora, Opal and Holographic also respond to the audio with subtle changes in light. The title sequence runs once per tab session. Click, tap or press Escape to skip it. The system reduced-motion setting disables the sequence and animated effects.

Sample dates start on first use. **How it works → Reset sample releases** restores the samples after confirmation while keeping your own releases and uploads.

<details>
<summary>List, Calendar, Preflight, Teaser Studio and mobile views</summary>

![List in Opal](afterframe/screenshots/release-desk.png)
![Monthly calendar in Obsidian](afterframe/screenshots/calendar-dark.png)
![Preflight artwork comparison](afterframe/screenshots/preflight.png)
![Teaser Studio preview and waveform](afterframe/screenshots/teaser-studio.png)
<img src="afterframe/screenshots/mobile-release-desk.png" alt="Mobile Gallery in Holographic" width="330"> <img src="afterframe/screenshots/mobile-calendar.png" alt="Mobile calendar and agenda in Black Cherry" width="330">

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
