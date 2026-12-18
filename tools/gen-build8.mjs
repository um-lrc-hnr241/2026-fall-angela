// Generates build-8.html from tools/build8.json, reusing build-7.html's header and footer.
// Run from the repo root: node tools/gen-build8.mjs
import fs from "fs";
const data = JSON.parse(fs.readFileSync("tools/build8.json", "utf8"));
const src = fs.readFileSync("build-7.html", "utf8");
const HOSTS = [
  ["coile", "Katherine Coile", "Narration", "#c3a6ff", "01"],
  ["gregg", "Owen Gregg", "Reconsolidation", "#79e2c2", "02"],
  ["patel", "Krish Patel", "Phenomenality", "#ffd27a", "03"],
  ["brenner", "Clinton Brenner", "Deliberation", "#7fd6ff", "04"],
  ["pazona", "Grady Pazona", "Phenomenality", "#ff9a76", "05"],
  ["xie", "Carl Xie", "Phenomenality", "#9fb8ff", "06"],
];
// Use each host's chip from Build 7 so labels stay in sync.
for (const h of HOSTS) {
  const m = src.slice(src.indexOf(`id="${h[0]}"`)).match(/<span class="chip">([^<]+)<\/span>/);
  if (m) h[2] = m[1];
}
// Shown on every channel that has no Build 8 yet.
const FALLBACK = "https://docs.google.com/document/d/1XN6ZzoMijqCfdtMU6UYrFuj1B2_fJMO8TWdH7FQyxkY/edit?usp=sharing";
const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const head = src.slice(0, src.indexOf('<main id="main">'))
  .replace(/<title>[^<]*<\/title>/, "<title>Build 8 · Individual builds · Team Angela</title>")
  .replace('<a href="build-7.html" aria-current="page">', '<a href="build-7.html">')
  .replace('<a href="build-8.html">', '<a href="build-8.html" aria-current="page">')
  .replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Team Angela’s Build 8: each host’s individual build."');
const foot = src.slice(src.indexOf("  </main>"));
const live = HOSTS.filter(h => data[h[0]]).length;
const sections = HOSTS.map(([key, name, chip, accent, n]) => {
  const first = name.split(" ")[0];
  const b = data[key];
  const top = `        <section class="essay panel host-build${b ? "" : " is-pending"}" id="${key}" style="--accent:${accent}" aria-labelledby="${key}-name">
          <div class="host-build-head">
            <p class="code">ANGELA-${n} · Build 8</p>
            <h2 id="${key}-name"><a href="team/${key}.html">${name}</a></h2>
            <span class="chip">${chip}</span>
            <span class="build-state${b ? " is-live" : ""}"><span class="status-dot" aria-hidden="true"></span>${b ? "Draft on file" : "Awaiting upload"}</span>
          </div>`;
  if (!b) return `${top}
          <p class="pending-note">${first}’s Build 8 is not on file here yet, possibly because of a display bug on this site. In the meantime, please use <a href="${FALLBACK}" target="_blank" rel="noopener">the team’s Build 8 document</a> to read it.</p>
        </section>`;
  const subs = b.sections.length > 1 || (b.sections[0].title && b.sections[0].title !== b.title);
  // An untitled opening section gets no heading; titled ones are numbered in order.
  // `passage` (optional) is the Scarry passage quoted at the top.
  let num = 0;
  const passage = b.passage ? `\n          <blockquote class="build-passage"><p>Passage: ${esc(b.passage)}</p></blockquote>` : "";
  const body = passage + b.sections.map((s, i) => {
    const n2 = subs && s.title ? ++num : 0;
    const h = n2 ? `\n          <h3 class="build-sub" id="${key}-${n2}"><span class="n">0${n2}</span>${esc(s.title)}</h3>` : "";
    const ps = s.paras.map((p, j) => `          <p${i === 0 && j === 0 ? ' class="lede"' : ""}>${p.startsWith("<") ? p : esc(p).replace(/&lt;(\/?em)&gt;/g, "<$1>")}</p>`).join("\n");
    return h + "\n" + ps;
  }).join("\n");
  const cite = b.cite ? `\n          <p class="build-cite">Works cited in this build: ${b.cite}. Full entries on the <a href="sources.html">sources</a> page.</p>` : "";
  return `${top}
          <h3 class="build-title">${esc(b.title)}</h3>${body}${cite}
        </section>`;
}).join("\n\n");
const main = `<main id="main">
    <div class="file-head">
      <div class="page-head">
        <p class="eyebrow">File B-08 · Individual builds · Six channels</p>
        <h1>Build 8: one build per host</h1>
        <p>Each host’s Build 8, on its own channel. Pick a host to read their build.</p>
      </div>
      <a class="btn btn-ghost" href="builds.html">← Back to the line</a>
    </div>
    <dl class="file-meta">
      <div><dt>Status</dt><dd>${live} of 6 uploaded</dd></div>
      <div><dt>Course</dt><dd>HONORS 241 · Professor Hoffman</dd></div>
      <div><dt>Format</dt><dd>Individual essays</dd></div>
      <div><dt>Channels</dt><dd>ANGELA-01 to ANGELA-06</dd></div>
    </dl>
    <div class="file-layout">
      <nav class="file-index panel" aria-label="Hosts in this file">
        <h2 class="panel-title">Channels <span class="code">6 hosts</span></h2>
        <ol>
${HOSTS.map(([k, name, , , n]) => `          <li><a href="#${k}"><span class="n">${n}</span>${name}</a></li>`).join("\n")}
        </ol>
      </nav>
      <div class="host-builds">
${sections}

        <p class="page-next"><a href="build-7.html">← Previous file: Build 7</a><a href="sources.html">Sources for every build →</a></p>
      </div>
    </div>
`;
fs.writeFileSync("build-8.html", head + main + foot);
console.log(`build-8.html written: ${live} of 6 uploaded`);
