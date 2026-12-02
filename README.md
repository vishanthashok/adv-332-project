# Filmiq

A complete browser-based soccer film-room demo, rebuilt for ADV 332. Includes the supplied Filmiq brand, a public landing page, coach workspace, real video import, and connected player and parent previews.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvishanthashok%2Fadv-332-project)

## Deploy a private demo on Vercel

Import this repository into Vercel as a Vite project with the root directory blank. In **Settings → Environment Variables**, set these values for **Production**. Set them for **Preview** as well if you want to sign into branch previews.

| Name | Value |
| --- | --- |
| `DEMO_EMAIL` | The email you want to use as the demo username |
| `DEMO_PASSWORD` | A long, unique password for this demo |
| `DEMO_SESSION_SECRET` | A separate random signing key. Generate one with `openssl rand -hex 32`. |

Keep all three as server-side variables, without a `VITE_` prefix. Deploy or redeploy after setting them. A fresh visit opens **Sign in to Filmiq**, and successful sign-in opens the overview or the original workspace link. Use the sign-out icon next to the coach profile to end the session.

The route guard covers pages, scripts, and demo media on deployments of this version. Missing variables keep the workspace locked. The password gate controls access to the deployment. Assets and code in a public repository remain public, as do earlier public deployments unless their access is changed separately.

The standalone Vite development server opens the workspace directly. Use `vercel dev` with the three Development variables to exercise the sign-in flow locally.

## A five-minute presentation

1. Open either **PSG vs Barcelona** or **Passing options and the 2-v-1** from the dashboard. Choose a key moment, select **Inspect frame**, and open **Video analytics** to see clip coverage, topic counts, and the timestamped timeline.
2. To explore the original coaching workflow, open **Edit coaching notes** from the PSG study or choose **Match analysis** from the sidebar.
3. In Match analysis, click **0:37–0:50 Watch evidence**. The existing clip viewer plays that passage of the bundled PSG–Barcelona video. Close the viewer.
4. Open **Player heatmaps**. Select Hakimi, switch between first and second half, then select Safonov and toggle sample points. The coordinates are deterministic positional examples, not tracking data.
5. Open **Development radar**. Select a player, compare the five previous/current demo values and click a dimension for its coaching explanation and video reference. Both profiles are fictional; no previous match has been analyzed.
6. Return to **Match analysis** and choose **Build a training drill** under a development focus. Generate a drill, then generate its alternate variation. Each plan includes duration, setup, instructions and coaching cues.
7. Select **Assign & publish feedback**, choose a roster player and drill, and edit the coaching cue. Publish, then select **Open player inbox**. The correct player is selected automatically.
8. Watch the published source clip, mark it reviewed and complete the drill checklist. Refresh to demonstrate persistence. The parent view and existing development activity counts also use the same published feedback.
9. The original film room, annotations, Keep/Skip, roster management, video import and CSV export remain available. Imported videos require manual tagging.

The six curated demo moments also have **downloadable MP4 excerpts** (13–21 seconds each), with individual thumbnails. Download links remain available only while the original curated start/end ranges are unchanged.

## What works

- Match analysis: curated summary, three strengths, three weaknesses, six timestamped video references.
- Interactive SVG player heatmaps with seeded role-based coordinates, starting-player selection, half toggle and sample-point toggle.
- Five-axis player development radar with fictional previous/current comparison, accessible numeric table and evidence explanations.
- Template-based drill generation: two variations per weakness, downloadable plan, coach-edited feedback publishing into the existing player inbox.

- Real video file import, browser codec validation, native playback, seeking, playback of timestamped ranges.
- Local IndexedDB storage of videos, match metadata, roster, notes, annotations, review decisions, and training completion. Workspace metadata also has a localStorage backup/fallback; video blobs remain in IndexedDB.
- Searchable match library and moment queue, category tagging, player assignment, editable start/end times, notes, cues, and drills.
- Six frame-specific guided video annotations: automatic coaching pauses, hand-placed circles/arrows, cue captions, resume/replay, teaching-frame jump and clean-video toggle. These work from intelligence, radar, drill evidence and the player inbox. Marks appear only on the exact paused frame.
- Arrow and ellipse annotations on paused footage, annotation undo, Keep/Skip decisions, decision undo, and batch publication.
- Player selection, coach-published feedback, review acknowledgement, and training checklist.
- Parent summaries, printable summary, and development activity counts.
- Player creation/editing, club settings, and coaching CSV exports with formula-injection protection.
- Original Filmiq logo, responsive layouts, accessible form labels, keyboard focus handling, reduced-motion support, and mobile navigation.

## Deliberate demo boundaries

- **No machine learning.** The demo video has curated, labeled film-study prompts. New uploads require manual tagging; no analysis is silently fabricated.
- **Single demo login.** The deployed sign-in shares one configured credential pair. Data remains in the current browser on the current origin. Player and parent views share that workspace, and publication sends no messages.
- Clearing site data or moving to another browser/device loses access to locally stored work. Keep original video files and export notes as a backup. Persistent-storage permission depends on the browser.
- Supports videos up to 1 GB, subject to available browser quota. H.264 MP4 and WebM are recommended; MOV/HEVC compatibility varies by browser. Long videos need adequate local disk space.
- Manual clips are stored as start/end ranges over the original video, not rendered new files. Six fixed demo clips are supplied as downloadable MP4s; arbitrary uploaded-clip rendering is not implemented.
- No billing, camera-platform integrations, voice recording, AI chat, or measured player performance scoring. Heatmaps and radar values are explicitly labeled DEMO DATA; drill generation uses seeded templates. Radar references are team-level teaching examples, not verified individual performance evidence.

## Demo videos

[PSG–Barcelona — compressed demo MP4](https://raw.githubusercontent.com/vishanthashok/adv-332-project/main/public/psg-barcelona-demo.mp4)

[Passing options and the 2-v-1](public/studies/passing-options.mp4) is a 41-second, user-supplied tactical recording with five guided moments. Both studies show metrics derived from their hand-tagged chapter ranges and topics.

The PSG study uses user-supplied CBS Sports Golazo footage. The 1080p original is compressed to a 540p H.264/AAC full video, with six 720p excerpts and individual thumbnails. Broadcaster watermarks remain visible. Credits and transformation details are in [ATTRIBUTION.md](ATTRIBUTION.md). The roster includes both confirmed matchday squads (46 players), with club, shirt number, and starter/bench status. Analysis and drills are curated demo suggestions, not statements from club staff. No Creative Commons license is claimed for this source.

## Local development

Node 22.12+ (Node 24 also supported).

```sh
npm ci
npm run dev
```

## Validation

```sh
npm test
npm run build
npm run preview
```

Automated tests cover seeded heatmap determinism and bounds, complete training templates, radar dimensions, publication into the persisted player inbox, stored video persistence, match/media cleanup, review and training persistence, range validation, time conversion, safe CSV exports, and prevention of stale demo-clip downloads. The suite also checks demo sign-in, session rotation, sign-out, deep links, and access to static assets. GitHub Actions runs tests and a production build.

Built with React, TypeScript, Vite, IndexedDB, and Lucide.

## Architecture and new demo modules

The existing React/TypeScript/Vite single-page app uses a small pathname router in `src/App.tsx`, shared workspace context in `src/context.tsx`, and IndexedDB data/media stores in `src/data.ts`. Existing routes and data models remain compatible; no backend or additional dependency was introduced.

`src/demoAnalysis.ts` contains deterministic demo coordinates, comparison profiles, curated coaching themes, six drill templates and the feedback factory. `src/AnalysisViews.tsx` provides `/app/intelligence`, `/app/heatmaps`, `/app/radar` and `/app/drills` (optionally `/app/drills/:weakness`). It reuses the existing `ClipModal`, workspace update/save flow and `Moment` model. `/app/player/:playerId` opens the existing inbox for the assigned player. Scoped styling is in `src/analysis.css`.

Feedback is stored as an ordinary published `Moment`, so it participates in existing player/parent views, review acknowledgement, training completion, film-room editing and CSV export. The source timestamp remains attached to the current video; generated feedback does not replace the original curated moment.
