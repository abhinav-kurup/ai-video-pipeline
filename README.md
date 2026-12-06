# Tech Shorts Studio — checkpoint 001

Fresh quality-first project for animated technology shorts. This is an initial implementation, NOT a finished production system or publishable video. No previous project reused; no paid API calls made. The final visual goal remains cinematic, richly detailed 2.5D/3D storytelling inspired by the reference tutorial, not simple diagrams.

## Resume here
Read `tasks.json` and `docs/RESEARCH.md`, then `productions/anc/STORY.md` and `docs/QUALITY.md`. `tasks.json` is the source of truth for progress. The ledger stores dependencies, acceptance criteria, next action and evidence SHA-256 hashes. A task marked done is only the scoped task, not overall creative approval. Do not restart completed tasks unless evidence changes. `review` means human review is needed, not completion. `blocked` means resolve the stated issue before changing to in_progress. No paid fallback. Only one writer should edit the ledger at a time.

**Next action:** on a network-enabled development machine, clone the reference repo into a separate `vendor/` folder, inspect code, dependencies, asset licensing and sample reference frames, record commit hash, test original rendering in isolated environment. Then implement the first Remotion scene and iterate against a curated visual benchmark. Do not treat VTK preview as approved art direction. Follow the shot plan but lock timings after recording actual narration. No public upload until creative and technical review pass.

## What actually runs now
Python 3.11+ (tested in current Linux sandbox), VTK 9.6.2 (EGL offscreen), NumPy, Pillow, FFmpeg/FFprobe. FFmpeg and compatible graphics drivers must be installed separately. The local renderer is a temporary 3D geometry/timing benchmark, not a replacement for the planned Three.js/Remotion stack. Windows rendering has not been tested. Node/Chromium were present but dependency installation and GitHub cloning were blocked by DNS. The supplied 12s preview has no audio and is 360x640 at 15fps to make this development test fast.

```sh
python -m pip install -r requirements.txt
python -m studio.checkpoint status
python -m studio.checkpoint next
python -m unittest discover -s tests -v
python -m studio.benchmark --output outputs/anc-benchmark.mp4 --fps 15
python -m studio.qa outputs/anc-benchmark.mp4 --report outputs/qa.json
```

Single frame (6s): `python -m studio.benchmark --still 6 --output outputs/preview.png`.

Example checkpoint after actual verification (do not run blindly): `python -m studio.checkpoint update T05 done --evidence outputs/anc-benchmark.mp4 --evidence outputs/qa.json --note "Verified render; visual approval is separate"`.

Outputs: `anc-benchmark.mp4`, `hero.png`, `preview.png`, `contact-sheet.png`, `qa.json`, `test.log`, `render.log`. Render generation writes a temporary file and replaces destination only on success; rerender from scratch if interrupted. Shot-level resumable rendering, production UI, LLM automation, final audio, asset creation, final story animation are not yet implemented. Current preview quality is explicitly rejected: sparse background, flat materials/light, limited camera, approximate headphone geometry, no human performance, no finished sound. The prototype does not demonstrate ANC itself; wave geometry is disabled pending accurate visualization. The script and research are an initial draft and need technical/creative review.

## Checkpoint 002 — current resume point (supersedes benchmark commands above)

The user has requested no temporary rendering engines. The actual production source is now in `production/`; the older benchmark is retained solely as historical evidence. Read `production/README.md` and `docs/CHECKPOINT-002.md`. Git and npm dependency downloads still fail DNS, so no actual Three.js footage has been rendered. Six logic tests pass and production export fails closed without real dependencies and audio. Resume on a network-enabled machine; do not rerun the VTK renderer. No final video or creative approval is claimed.
