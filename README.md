# AFTERFRAME v3.0 — Independent Artist Workspace

[Open AFTERFRAME](https://after-frame-six.vercel.app/) to plan a song or film, prepare the artwork and master, and make promotional material. No sign-in is required. Your releases and uploads stay in the browser you use.

![First visit to the Porcelain Release Desk](afterframe/screenshots/gallery.png)

## Prepare a release

1. Choose **Add my first release**. A title and date are enough to start. To explore without your own files, open *Residual Frequencies* and try **Use sample cover** on its checklist.
2. In **Plan**, review the next milestone or open the full roadmap. Tasks follow your release date until you set their own dates. You can rename, skip, restore or tick them off. A missed date leaves the task open. Download an **.ics** snapshot of open tasks for your calendar.
3. In **Checklist**, add artwork, a finished song or film, and credits. Compare the original and cropped artwork, drag the preview or adjust it with the keyboard. Download a JPG or explicitly use the copy. **Restore original** returns to the first image. Enlarging a small crop cannot recover lost detail.
4. Add optional credits, genre, release format, language, distributor, identifiers and links under **Edit details → More release details**. **Plan → Release details & backup** downloads a plain-text metadata sheet. Marking a release published only updates your local catalog.

Song suggestions include optional playlist pitching and distributor lead time. See [Spotify for Artists](https://artists.spotify.com/en/new-releases), [DistroKid’s release guide](https://support.distrokid.com/hc/en-us/articles/52677658186003-How-to-Release-Music-on-DistroKid-Step-by-Step-for-New-Members) and [artwork guidance](https://support.distrokid.com/hc/en-us/articles/360013534334-What-Are-the-Requirements-for-Album-Artwork). Film plans cover stills, screenings, premiere announcements and [festival submissions](https://filmfreeway.com/articles/film-fest-submission-checklist/). Check deadlines with each service. The checklist cannot establish rights, verify every frame or guarantee acceptance.

![A song roadmap with editable milestones](afterframe/screenshots/roadmap.png)

## Make promotional material

| Format | Output | Availability |
| --- | --- | --- |
| Video teaser | 15 seconds, 720 × 1280 with audio, MP4 or WebM | Ready songs |
| Square post | 1080 × 1080 PNG | Ready songs and films |
| Vertical story | 1080 × 1920 PNG | Ready songs and films |

In **Teaser Studio** drag the selection, press the arrow keys to move by a tenth of a second, or hold Shift to move by a second. Preview before recording. Keep the tab visible until the download appears. For a ready film, open **Promote** for stills. Save exported files separately.

<details>
<summary>Artwork correction, checklist and promo previews</summary>

![Square artwork editor with two previews](afterframe/screenshots/artwork.png)
![Release checklist and artwork comparison](afterframe/screenshots/preflight.png)
![Teaser Studio excerpt controls](afterframe/screenshots/teaser-studio.png)
![Vertical release story](afterframe/screenshots/story.png)

</details>

## Listen while you work

Press the small vinyl to start or pause Studio Radio. Open **Radio** to select a track, seek, mute or change volume. Minimize the room to continue listening across views. Playback starts on request. Teaser preview, recording and exported video playback pause Radio. Resume manually when ready.

![Redline playing in Studio Radio in Aurora](afterframe/screenshots/studio-radio.png)

### Music credits and use

- **Redline** · AFTERFRAME, generated with [OpenAI Sound](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex). Original 54-second instrumental created from a text prompt for this project. It features electric guitars, bass and acoustic drums. No commercial recording or audio reference was supplied. The [OpenAI Terms of Use, Ownership of content](https://openai.com/policies/terms-of-use/) assign OpenAI’s rights in output to the generating user to the extent permitted by law. See also the [Service Terms](https://openai.com/policies/service-terms/). This is the basis for the project owner’s distribution, playback and promotional use. Output may be non-unique. No separate third-party music licence or blanket public relicensing is implied.
- **Residual Frequencies** and **Signal / 01** · Nacre Studio, fictional sample releases. Both use the same original AFTERFRAME demo recording, `residual-demo.wav`. It is supplied for playback and sample teaser demonstrations. The project does not include a separate stock-music licence.
- **Your uploads** remain yours. Only use files you have permission to share. Radio has a separate audio path and never supplies the soundtrack for a teaser. Redline is available in the station without adding a release to your catalog.

The player streams the selected file on demand. Redline has a playback-only level adjustment of −3.4 dB to match the original demo. A Web Audio analyser drives the equalizer and orbital display. Motion stops when paused, muted, hidden or reduced motion is enabled.

## Views and accessibility

Gallery, List and Calendar share your catalog and filters. The header swatch offers Porcelain, Obsidian, Aurora, Opal, Black Cherry and Holographic. Porcelain opens on a first visit. Arrow keys move between swatches, Enter selects and Escape dismisses. Skip the entrance with a click, tap or Escape. The system reduced-motion setting suppresses the entrance and visualizer animation.

<details>
<summary>List, Calendar and mobile layouts</summary>

![List in Opal](afterframe/screenshots/release-desk.png)
![Calendar in Obsidian](afterframe/screenshots/calendar-dark.png)
<img src="afterframe/screenshots/mobile-release-desk.png" alt="Mobile Gallery in Holographic" width="330"> <img src="afterframe/screenshots/mobile-calendar.png" alt="Mobile calendar in Black Cherry" width="330">

</details>

## Storage, backup and browser limits

- Records use localStorage. Files use IndexedDB. Each site address, browser and profile has its own storage. Clearing site data, private browsing and quota limits can cause loss. Keep originals and check for storage warnings. Avoid simultaneous edits in multiple tabs.
- **Plan → Release details & backup → Back up release** saves one unencrypted `.afterframe` file with its details, milestones and attached media, including the original behind an applied crop. Protect backups as you would an unreleased master. Exported promos, app preferences and the radio queue are separate.
- **How it works → Restore a backup** checks the file and creates a separate personal release. Repeated imports create separate copies and consume more space. Only restore files you trust. Format and decoding checks cannot detect all damage. Calendar exports are one-time copies without synchronization.
- **Reset sample releases** replaces edits and uploads on the five sample entries. Back up any sample you have customized first. Personal releases are retained.
- Use recent desktop Chrome or Edge for recording. Browser support for Web Audio, canvas capture, MediaRecorder and codecs determines availability. Safari, Firefox and mobile support can differ. Keep enough free memory to decode the entire master.
- Artwork accepts up to 25 MiB and 50 megapixels. Try JPG or PNG. Songs must be 15 seconds to 20 minutes for a teaser, up to 150 MiB. Try WAV or MP3. Films accept up to 512 MiB. Try MP4 or WebM. The editor makes square JPGs for songs and 16∶9 JPGs for films.

## Development and hosting

Use Node.js 18 or newer from the repository root. No install or build is required.

```sh
npm --prefix afterframe run check
npm --prefix afterframe run dev
```

Open [localhost:4173](http://localhost:4173/). For Vercel, select **Other** and set the root directory to `afterframe`. The [static configuration](afterframe/vercel.json) serves that directory. Keep private media, credentials and QA files outside it.

AI tools including Codex assisted with implementation, testing and documentation. Sample releases are fictional. Font licences are included in [assets](afterframe/assets/).
