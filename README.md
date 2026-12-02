# Portfolio site template

Starter site for HNR 241 group portfolio sites. The group-provisioning
workflow generates each group's repo from this template and turns on GitHub
Pages for it; the site-builder agent then edits the files in response to
`@agent build` comments in the group's planning Doc.

- `index.html` — placeholder home page.
- `styles.css` — one shared stylesheet, linked from every page.
- `.nojekyll` — tells GitHub Pages to serve the files as-is.
- `images/`, `videos/` — empty to start. The agent copies files here from the
  group's Drive Assets folder. (The `.gitkeep` files only exist so Git keeps
  the empty folders.)

Changes to this template only affect repos generated afterward.

## Team Angela's site

Two looks share `styles.css`:

- **The park** (`<body class="west">`): home, builds, team, games, sources, search.
- **The lab** (`<body class="lab">`): the build files (`build-2.html`,
  `conclusion.html`) and the host profiles in `team/`.

Pages and scripts:

- `builds.html` + `journey.js`: the train line, one stop per build, each with
  its own challenge.
- `sources.html` + `sources.js`: the alphabetical, searchable source archive.
  Add a source by copying one `<li class="source">` into the right letter
  group (`data-kind` is `build`, `course` or `media`).
- `team/*.html`: host diagnostic profiles.
- `search.js`: the site search index.
- `transition.js`: the "accessing host profile" screen when opening a profile.

### Adding a photo to a host profile

Put the photo in `images/team/` (for example `images/team/coile.jpg`). In that
member's `team/<name>.html`, find `<div class="portrait">` and replace the
`<svg>…</svg>` inside it with:

```html
<img src="../images/team/coile.jpg" alt="Katherine Coile">
```
