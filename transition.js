// Leaving the park for the lab: a short boot screen before a host profile opens.
const hostNames = {
  coile: "Katherine Coile",
  gregg: "Owen Gregg",
  patel: "Krish Patel",
  brenner: "Clinton Brenner",
  pazona: "Grady Pazona",
  xie: "Carl Xie"
};

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href*="team/"][href$=".html"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const key = destination.pathname.split("/").pop().replace(/\.html$/, "");
  if (!hostNames[key]) return;
  event.preventDefault();

  const overlay = document.createElement("div");
  overlay.className = "boot-overlay";
  overlay.setAttribute("role", "status");
  const inner = document.createElement("div");
  const line = document.createElement("p");
  line.textContent = `Accessing host profile · ${hostNames[key]}`;
  const bar = document.createElement("div");
  bar.className = "bar";
  bar.append(document.createElement("span"));
  inner.append(line, bar);
  overlay.append(inner);
  document.body.append(overlay);
  window.setTimeout(() => window.location.assign(destination.href), 700);
});
