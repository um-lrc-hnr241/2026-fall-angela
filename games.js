const shuffle = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/* ---------- Reveries: memory match ---------- */
(() => {
  const grid = document.querySelector("#memory-grid");
  const status = document.querySelector("#memory-status");
  const reset = document.querySelector("#memory-reset");
  if (!grid || !status || !reset) return;

  const symbols = [
    { emoji: "🪑", name: "chair" },
    { emoji: "🧥", name: "coat" },
    { emoji: "🐎", name: "horse" },
    { emoji: "🌹", name: "rose" },
    { emoji: "🔫", name: "pistol" },
    { emoji: "🌳", name: "tree" }
  ];
  let cards = [];
  let open = [];
  let flips = 0;
  let matched = 0;
  let locked = false;

  const render = () => {
    grid.replaceChildren();
    cards.forEach((card, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory-card";
      const shown = card.matched || open.includes(index);
      if (shown) button.classList.add("is-flipped");
      if (card.matched) button.classList.add("is-matched");
      button.textContent = shown ? card.emoji : "✦";
      button.setAttribute("aria-label", shown ? `Card ${index + 1}: ${card.name}` : `Card ${index + 1}: face down`);
      button.disabled = card.matched || open.includes(index);
      button.addEventListener("click", () => flip(index));
      grid.append(button);
    });
  };

  const flip = (index) => {
    if (locked) return;
    open.push(index);
    flips += 1;
    render();
    if (open.length < 2) {
      status.textContent = `Flips: ${flips}. Find its pair.`;
      return;
    }
    const [a, b] = open;
    if (cards[a].emoji === cards[b].emoji) {
      cards[a].matched = cards[b].matched = true;
      matched += 1;
      open = [];
      render();
      status.textContent = matched === symbols.length
        ? `Every reverie recovered in ${flips} flips. The host remembers.`
        : `A match: the ${cards[a].name}. Flips: ${flips}.`;
    } else {
      locked = true;
      status.textContent = `No match. Flips: ${flips}.`;
      window.setTimeout(() => {
        open = [];
        locked = false;
        render();
      }, 800);
    }
  };

  const start = () => {
    cards = shuffle([...symbols, ...symbols]).map((s) => ({ ...s, matched: false }));
    open = [];
    flips = 0;
    matched = 0;
    locked = false;
    status.textContent = "Flip any card to begin.";
    render();
  };

  reset.addEventListener("click", start);
  start();
})();

/* ---------- Who said it? quiz ---------- */
(() => {
  const prompt = document.querySelector("#quiz-prompt");
  const options = document.querySelector("#quiz-options");
  const status = document.querySelector("#quiz-status");
  const progress = document.querySelector("#quiz-progress");
  const next = document.querySelector("#quiz-next");
  if (!prompt || !options || !status || !progress || !next) return;

  const thinkers = ["Scarry", "Gell", "Montaigne", "Plato", "Hegel", "Dennett"];
  const questions = [
    { idea: "A chair is shaped like “perceived-pain-wished-gone.”", answer: "Scarry" },
    { idea: "A complex pattern traps its viewer in a “pleasurable frustration.”", answer: "Gell" },
    { idea: "The self is continually changing alongside its experiences.", answer: "Montaigne" },
    { idea: "An unfamiliar experience can unsettle what someone takes to be real and redirect their choices.", answer: "Plato" },
    { idea: "Consciousness is parallel “multiple drafts” with no central place where experience happens.", answer: "Dennett" },
    { idea: "Feeling is completed not inside one person but between persons, through what they make.", answer: "Hegel" },
    { idea: "Made objects are “materializations of the elusive embodied capacity for memory.”", answer: "Scarry" },
    { idea: "A kolam pattern protects a household by frustrating the demon who faces it.", answer: "Gell" }
  ];
  let order = [];
  let current = 0;
  let score = 0;

  const show = () => {
    if (current >= order.length) {
      prompt.textContent = `You scored ${score} out of ${order.length}.`;
      progress.textContent = "Quiz complete";
      options.replaceChildren();
      status.textContent = score === order.length ? "Perfect. You could teach the seminar." : "Play again to sharpen your reading.";
      next.textContent = "Play again";
      next.hidden = false;
      return;
    }
    const q = order[current];
    progress.textContent = `Idea ${current + 1} of ${order.length} · Score ${score}`;
    prompt.textContent = q.idea;
    status.textContent = "";
    next.hidden = true;
    options.replaceChildren();
    thinkers.forEach((name) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option";
      button.textContent = name;
      button.addEventListener("click", () => answer(name, button));
      options.append(button);
    });
  };

  const answer = (name, button) => {
    const q = order[current];
    options.querySelectorAll("button").forEach((b) => {
      b.disabled = true;
      if (b.textContent === q.answer) b.classList.add("is-correct");
    });
    if (name === q.answer) {
      score += 1;
      status.textContent = `Correct: ${q.answer}.`;
    } else {
      button.classList.add("is-wrong");
      status.textContent = `Not quite. That one is ${q.answer}.`;
    }
    progress.textContent = `Idea ${current + 1} of ${order.length} · Score ${score}`;
    next.textContent = current + 1 < order.length ? "Next idea →" : "See my score";
    next.hidden = false;
    next.focus();
  };

  const start = () => {
    order = shuffle(questions);
    current = 0;
    score = 0;
    show();
  };

  next.addEventListener("click", () => {
    if (current >= order.length) {
      start();
      return;
    }
    current += 1;
    show();
  });
  start();
})();

/* ---------- Wish it gone: timing game ---------- */
(() => {
  const zone = document.querySelector("#wish-zone");
  const marker = document.querySelector("#wish-marker");
  const startButton = document.querySelector("#wish-start");
  const act = document.querySelector("#wish-act");
  const status = document.querySelector("#wish-status");
  if (!zone || !marker || !startButton || !act || !status) return;

  let position = 0;
  let direction = 1;
  let speed = 0;
  let zoneStart = 0;
  let zoneWidth = 0;
  let streak = 0;
  let best = 0;
  let running = false;
  let lastTime = 0;

  const placeZone = () => {
    zoneStart = 5 + Math.random() * (90 - zoneWidth);
    zone.style.left = `${zoneStart}%`;
    zone.style.width = `${zoneWidth}%`;
  };

  const tick = (time) => {
    if (!running) return;
    const delta = lastTime ? (time - lastTime) / 1000 : 0;
    lastTime = time;
    position += direction * speed * delta;
    if (position >= 100) { position = 100; direction = -1; }
    if (position <= 0) { position = 0; direction = 1; }
    marker.style.left = `${position}%`;
    window.requestAnimationFrame(tick);
  };

  const begin = () => {
    streak = 0;
    speed = 45;
    zoneWidth = 24;
    position = 0;
    direction = 1;
    lastTime = 0;
    running = true;
    placeZone();
    act.disabled = false;
    startButton.textContent = "Restart the loop";
    status.textContent = `Loops survived: 0 · Best: ${best}`;
    act.focus();
    window.requestAnimationFrame(tick);
  };

  act.addEventListener("click", () => {
    if (!running) return;
    if (position >= zoneStart && position <= zoneStart + zoneWidth) {
      streak += 1;
      best = Math.max(best, streak);
      speed += 12;
      zoneWidth = Math.max(6, zoneWidth - 2.5);
      placeZone();
      status.textContent = `Awake! Loops survived: ${streak} · Best: ${best}`;
    } else {
      running = false;
      act.disabled = true;
      startButton.textContent = "Try the loop again";
      status.textContent = `The loop resets you. Loops survived: ${streak} · Best: ${best}`;
    }
  });

  startButton.addEventListener("click", begin);
  zoneWidth = 24;
  placeZone();
})();
