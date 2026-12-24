# Niigata Mini Animations

**Languages:** [简体中文](README.md) · [日本語](README.ja.md) · **English**

## HTML animations

Each animation is an HTML file you can open in a browser. Each file plays on its own (Yahiko additionally loads its sound from the neighboring `audio/` folder). The table lists existing editions only.

This catalog is for readers; it is not an instruction file for agents.

| Animation | Available editions |
| --- | --- |
| Yahiko | [Simplified Chinese](films/yahiko/yahiko.html) · [Traditional Chinese](films/yahiko/yahiko-tw.html) · [English](films/yahiko/yahiko-en.html) |
| Echigo-Yuzawa Snow Country | [Simplified Chinese](films/yuzawa-yukiguni/yuzawa-yukiguni.html) · [Traditional Chinese](films/yuzawa-yukiguni/yuzawa-yukiguni-tw.html) · [Japanese](films/yuzawa-yukiguni/yuzawa-yukiguni-ja.html) |
| Takada Night Cherry Blossoms | [Simplified Chinese](films/takada-yozakura/takada-yozakura.html) · [Traditional Chinese](films/takada-yozakura/takada-yozakura-tw.html) |
| Nagaoka Fireworks | [Simplified Chinese](films/nagaoka-hanabi/nagaoka-hanabi.html) · [Traditional Chinese](films/nagaoka-hanabi/nagaoka-hanabi-tw.html) |

## Itinerary animations

Short films for bookable day tours: one ticket per stop, showing the time, the place and what you do. See [itinerary/](itinerary/README.md).

| Animation | Available editions |
| --- | --- |
| A Day Wandering Niigata City (from Naeba) | [Simplified Chinese](itinerary/niigata-city-day/niigata-city-day.html) |

## Layout

- `films/<film>/`: one folder per film — the current HTML, its language editions, the film's own scripts, source assets, exported videos and a `README.md`.
- `itinerary/<film>/`: itinerary films, same layout plus `src/` sources and `build.sh`.
- `tools/`: tools shared by several films; `common/series.js`: shared series code.
- `data/`: facts and sources for the copy; `docs/`: working methods and research; `licenses/`: licenses for embedded fonts and libraries.

## Older versions

In December 2026 the repository was reorganized by film. Older versions, trial pieces, per-round notes and outdated exports were removed from the current tree; history was not rewritten. They are all in commit `828dbcf`, the last commit before the reorganization:

```sh
git show 828dbcf:viz/autumn/yahiko-v25.html > yahiko-v25.html   # one file
git checkout 828dbcf -- stories/                                # a whole folder
```

Old paths: current films used to live in `viz/<season>/` (e.g. `viz/autumn/yahiko-v38.html` → `films/yahiko/yahiko.html`); tools in `viz/tools/`; per-round notes in `stories/`; comparisons in `reference/`; exports in `output/`.
