# AFTERFRAME.

A release desk for independent musicians and filmmakers.

Plan what's coming next, get your files ready and create something to share. Everything runs in your browser, without an account or a backend.

**[Open AFTERFRAME](https://after-frame-six.vercel.app/)** · [Full documentation](DOCUMENTATION.md)

![AFTERFRAME Release Desk in Porcelain](afterframe/screenshots/gallery.png)

## Why I built it

I wanted release management to feel like part of the creative process, not a separate admin job. After looking at independent artist workflows, I built the experience around three steps: plan, prepare and promote.

The artwork leads the interface. Motion connects screens, while the actual release checklist stays simple. Six visual atmospheres and Studio Radio give the workspace its own character. On phones, the focus shifts to quick access to releases and touch-friendly controls.

## What you can do

- **Plan:** Create and edit song or film releases, track deadlines and browse your catalog in Gallery, List or Calendar.
- **Prepare:** Check artwork, audio, video and credits. Crop and resize a cover without changing the original.
- **Promote:** Make a 15-second song teaser, square announcement or vertical story and download the result.
- **Make it yours:** Switch atmospheres, listen to music in Studio Radio, back up projects and export release dates to your calendar.

| Studio Radio | Teaser Studio |
| --- | --- |
| ![Studio Radio in Aurora](afterframe/screenshots/studio-radio.png) | ![Teaser Studio waveform and preview](afterframe/screenshots/teaser-studio.png) |

## Try it

Open the live app and choose **Explore a sample release**. In Residual Frequencies, select **Use sample cover** to complete the checklist, then open **Promote** to preview and export a teaser. You can also create a release with your own files.

## Run locally

Requires Node.js 18 or newer. No package installation, API keys or build step needed.

```bash
git clone https://github.com/Shades19-afk/AfterFrame.git
cd AfterFrame
npm --prefix afterframe run dev
```

Open [http://localhost:4173](http://localhost:4173/).

For syntax checks: `npm --prefix afterframe run check`.

## Under the hood

Built with HTML, CSS and JavaScript, using Canvas, Web Audio and MediaRecorder for creative output, and localStorage and IndexedDB for project data. Codex assisted with implementation, testing and iteration. Hosted on Vercel.

Projects and media stay in the browser; backups are not encrypted. Video export works best in recent desktop Chrome or Edge. Read the [full documentation](DOCUMENTATION.md) for storage limits, browser compatibility, keyboard controls and music credits.

## What's next

Collaborative release planning and distributor integrations, while keeping the individual artist's workflow simple.

Built by Shabd Srivastava for The Moon Devs Vibe Coder assessment.
