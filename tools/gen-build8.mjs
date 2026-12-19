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
  .replace(/<title>[^<]*<\/title>/, "<title>Build 8 · Conclusion · Team Angela</title>")
  .replace('<a href="build-7.html" aria-current="page">', '<a href="build-7.html">')
  .replace('<a href="build-8.html">', '<a href="build-8.html" aria-current="page">')
  .replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Team Angela’s Build 8: each host’s full essay and conclusion."');
const foot = src.slice(src.indexOf("  </main>"));
// Only promise a full entry for works that really are on the sources page.
const sourcesPage = fs.readFileSync("sources.html", "utf8");
const citeNote = cite => {
  const link = '<a href="sources.html">sources</a> page';
  const missing = cite.split(";").map(c => c.trim().match(/^[^\s,]+/)[0]).filter(n => !sourcesPage.includes(n));
  return missing.length ? `Full entries are on the ${link}, except ${missing.join(", ")} (not listed there yet).` : `Full entries on the ${link}.`;
};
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
  // If only a conclusion is on file, put it after that host's full Build 7 essay,
  // so every Build 8 is the whole essay ending in a "Conclusion" section.
  const only = b.sections.length === 1 && /^(conclusion)?$/i.test(b.sections[0].title || "") && !b.passage;
  let essay = "", title = b.title;
  if (only) {
    const a7 = src.indexOf(`id="${key}"`);
    const s7 = src.slice(a7, src.indexOf("</section>", a7));
    title = s7.match(/<h3 class="build-title">([\s\S]*?)<\/h3>/)[1].replace("Build 7", "Build 8");
    essay = "\n\n          " + s7.slice(s7.indexOf('<h3 class="build-sub"'), s7.indexOf('<p class="build-cite">')).trim() + "\n";
    num = (essay.match(/class="build-sub"/g) || []).length;
    b.sections[0].title = "Conclusion";
  }
  const isConclusion = t => /^conclusion\.?$/i.test(t.trim());
  const passage = b.passage ? `\n          <blockquote class="build-passage"><p>Passage: ${esc(b.passage)}</p></blockquote>` : "";
  const body = passage + b.sections.map((s, i) => {
    const n2 = (subs || only) && s.title ? ++num : 0;
    const h = n2 ? `\n          <h3 class="build-sub" id="${key}-${isConclusion(s.title) ? "conclusion" : n2}"><span class="n">0${n2}</span>${esc(s.title)}</h3>` : "";
    const ps = s.paras.map((p, j) => `          <p${!only && i === 0 && j === 0 ? ' class="lede"' : ""}>${p.startsWith("<") ? p : esc(p).replace(/&lt;(\/?em)&gt;/g, "<$1>")}</p>`).join("\n");
    return h + "\n" + ps;
  }).join("\n");
  const cite = b.cite ? `\n          <p class="build-cite">Works cited in this build: ${b.cite}. ${citeNote(b.cite)}</p>` : "";
  const jump = b.sections.some(s => isConclusion(s.title || "")) ? `\n          <p class="build-jump"><a class="btn btn-ghost btn-jump" href="#${key}-conclusion" aria-label="Jump to ${first}’s conclusion">Jump to conclusion ↓</a></p>` : "";
  return `${top}
          <h3 class="build-title">${only ? title : esc(title)}</h3>${jump}${essay}${body}${cite}
        </section>`;
}).join("\n\n");
const main = `<main id="main">
    <div class="file-head">
      <div class="page-head">
        <p class="eyebrow">File B-08 · Conclusion · Six channels</p>
        <h1>Build 8: Conclusion</h1>
        <p>Each host’s full revised essay, ending in their conclusion. Pick a host to read theirs.</p>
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

// Each uploaded host's profile gets a button straight to their conclusion.
for (const [key, name] of HOSTS) {
  if (!data[key] || !fs.readFileSync("build-8.html", "utf8").includes(`id="${key}-conclusion"`)) continue;
  const f = `team/${key}.html`;
  const s = fs.readFileSync(f, "utf8");
  if (s.includes(`build-8.html#${key}-conclusion`)) continue;
  const link = s.match(new RegExp(`(\\r?\\n\\s*)<a class="btn btn-ghost" href="../build-7.html#${key}">[^<]*</a>`));
  if (link) fs.writeFileSync(f, s.replace(link[0], () => `${link[0]}${link[1]}<a class="btn btn-ghost" href="../build-8.html#${key}-conclusion">Read ${name.split(" ")[0]}’s Build 8 conclusion →</a>`));
}
