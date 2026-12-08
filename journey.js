// The line: a train that travels between six stops, one per build.
(() => {
  const track = document.querySelector("[data-track]");
  const loco = document.querySelector("[data-loco]");
  const lineStatus = document.querySelector("[data-line-status]");
  const stations = [...document.querySelectorAll("[data-goto]")];
  const panels = [...document.querySelectorAll(".stop-panel")];
  if (!track || !loco || !stations.length || !panels.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  let reached = 0;
  const done = new Set();

  const placeTrain = (index, animate = true) => {
    const station = stations[index];
    const trackBox = track.getBoundingClientRect();
    const box = station.getBoundingClientRect();
    const x = box.left + box.width / 2 - trackBox.left - loco.offsetWidth / 2;
    if (!animate || reduceMotion) {
      loco.style.transition = "none";
      loco.style.transform = `translateX(${x}px)`;
      void loco.offsetWidth;
      loco.style.transition = "";
      return Promise.resolve();
    }
    loco.classList.add("is-moving");
    loco.style.transform = `translateX(${x}px)`;
    return new Promise((resolve) => {
      let finished = false;
      const end = () => {
        if (finished) return;
        finished = true;
        loco.classList.remove("is-moving");
        resolve();
      };
      loco.addEventListener("transitionend", end, { once: true });
      window.setTimeout(end, 2100);
    });
  };

  const render = () => {
    stations.forEach((s, i) => {
      s.disabled = i > reached;
      s.classList.toggle("is-current", i === current);
      s.classList.toggle("is-visited", done.has(i));
      if (i === current) s.setAttribute("aria-current", "step");
      else s.removeAttribute("aria-current");
    });
    panels.forEach((p, i) => { p.hidden = i !== current; });
  };

  const goTo = async (index, { scroll = true } = {}) => {
    const place = stations[index].querySelector(".name").textContent;
    if (index !== current) lineStatus.textContent = `All aboard… rolling to ${place}.`;
    await placeTrain(index);
    current = index;
    render();
    lineStatus.textContent = done.has(index)
      ? `Back at ${place}. The build is open.`
      : `Arrived at ${place}. Complete the challenge to open this build.`;
    if (scroll) panels[index].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  const complete = (index, message) => {
    const panel = panels[index];
    if (done.has(index)) return;
    done.add(index);
    reached = Math.max(reached, Math.min(index + 1, panels.length - 1));
    const status = panel.querySelector("[data-status]");
    if (status && message) status.textContent = message;
    panel.querySelector(".stop-task").querySelectorAll("button").forEach((b) => { b.disabled = true; });
    panel.querySelector(".stop-content").hidden = false;
    panel.querySelector("[data-skip]")?.closest(".task-row")?.setAttribute("hidden", "");
    render();
    const next = panel.querySelector("[data-depart], [data-restart]");
    window.setTimeout(() => next?.focus({ preventScroll: true }), 50);
    lineStatus.textContent = index < panels.length - 1
      ? "Build unlocked. The next station is open."
      : "End of the line. Every build is open.";
  };

  // ---------- Challenges ----------
  const tasks = {
    can(panel, finish) {
      const can = panel.querySelector("[data-can]");
      can.addEventListener("click", () => {
        can.classList.add("is-picked");
        finish("You picked up the can. A new loop begins.");
      });
    },

    piano(panel, finish, say) {
      const keys = [...panel.querySelectorAll("[data-key]")];
      const listen = panel.querySelector("[data-listen]");
      const freqs = [261.63, 293.66, 329.63, 392.0, 440.0];
      let ctx;
      let tune = [];
      let input = [];
      let playing = false;

      const tone = (i) => {
        try {
          ctx ||= new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.value = freqs[i];
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.55);
        } catch { /* sound is optional */ }
      };
      const flash = (i) => {
        keys[i].classList.add("is-lit");
        tone(i);
        window.setTimeout(() => keys[i].classList.remove("is-lit"), 380);
      };
      const newTune = () => {
        tune = Array.from({ length: 4 }, () => Math.floor(Math.random() * keys.length));
        input = [];
      };
      newTune();

      listen.addEventListener("click", async () => {
        if (playing) return;
        playing = true;
        input = [];
        say(`The piano plays: ${tune.map((i) => keys[i].textContent).join(", ")}. Your turn.`);
        for (const i of tune) {
          flash(i);
          await new Promise((r) => window.setTimeout(r, 560));
        }
        playing = false;
      });

      keys.forEach((key, i) => key.addEventListener("click", () => {
        if (playing) return;
        flash(i);
        input.push(i);
        const pos = input.length - 1;
        if (input[pos] !== tune[pos]) {
          say("A wrong note. The roll rewinds. Press Listen and try again.");
          input = [];
          return;
        }
        if (input.length === tune.length) finish("The piano answers you. The saloon falls quiet.");
        else say(`${input.length} of 4 notes.`);
      }));
    },

    analysis(panel, finish, say) {
      const term = panel.querySelector("[data-terminal]");
      const lines = ["> motor functions: FROZEN", "> analysis mode: ACTIVE · reviewing last loop", "> host: back online · loop resumed"];
      let step = 0;
      const log = (t) => {
        const p = document.createElement("p");
        p.textContent = t;
        term.append(p);
      };
      panel.querySelectorAll("[data-cmd]").forEach((btn) => btn.addEventListener("click", () => {
        const n = Number(btn.dataset.cmd);
        if (n !== step) {
          log("> command rejected: sequence error");
          say("Wrong order. The host keeps running its loop. Freeze it first, then analyse, then bring it back.");
          step = 0;
          panel.querySelectorAll("[data-cmd]").forEach((b) => { b.disabled = false; });
          return;
        }
        log(lines[n]);
        btn.disabled = true;
        step += 1;
        if (step === 3) finish("Diagnostic complete. The analysis is on file below.");
        else say(`Command accepted. ${3 - step} to go.`);
      }));
    },

    draw(panel, finish, say) {
      const sign = panel.querySelector("[data-sign]");
      const ready = panel.querySelector("[data-ready]");
      const fire = panel.querySelector("[data-fire]");
      const stage = panel.querySelector("[data-stage]");
      const duel = (state) => {
        stage.classList.remove("duel-ready", "duel-win", "duel-lose");
        if (state) stage.classList.add(`duel-${state}`);
      };
      let timer;
      let drawAt = 0;
      let armed = false;

      const reset = (msg) => {
        window.clearTimeout(timer);
        armed = false;
        drawAt = 0;
        ready.disabled = false;
        fire.disabled = true;
        sign.classList.remove("is-draw");
        sign.textContent = "Steady…";
        duel(null);
        if (msg) say(msg);
      };

      ready.addEventListener("click", () => {
        ready.disabled = true;
        fire.disabled = false;
        armed = true;
        drawAt = 0;
        duel("ready");
        sign.textContent = "Wait for it…";
        say("Hands steady. Don’t draw until the sign says so.");
        fire.focus();
        timer = window.setTimeout(() => {
          drawAt = performance.now();
          sign.textContent = "DRAW!";
          sign.classList.add("is-draw");
          timer = window.setTimeout(() => {
            if (!armed || !drawAt) return;
            reset("Too slow. The objection got there first. Try again.");
            duel("lose");
          }, 1000);
        },1200 + Math.random() * 2200);
      });

      fire.addEventListener("click", () => {
        if (!armed) return;
        if (!drawAt) {
          reset("Too soon. Even an objection deserves a fair fight. Step back into the street.");
          return;
        }
        const ms = Math.round(performance.now() - drawAt);
        if (ms > 1000) {
          reset(`Too slow (${ms} ms). The objection got there first. Try again.`);
          duel("lose");
          return;
        }
        window.clearTimeout(timer);
        sign.textContent = `${ms} ms`;
        duel("win");
        finish(`You drew in ${ms} milliseconds. The objection is answered.`);
      });
    },

    maze(panel, finish, say) {
      const rings = [...panel.querySelectorAll("[data-ring]")];
      const state = [1, 3, 2];
      const show = () => rings.forEach((r, i) => { r.style.transform = `rotate(${state[i] * 90}deg)`; });
      const turn = (i) => {
        state[i] = (state[i] + 1) % 4;
        show();
        const aligned = state.filter((s) => s === 0).length;
        if (aligned === 3) finish("The path is open. The center of the maze was never for the guests.");
        else say(`${aligned} of 3 rings aligned.`);
      };
      show();
      rings.forEach((r, i) => r.addEventListener("click", () => {
        if (!done.has(Number(panel.dataset.stop))) turn(i);
      }));
      panel.querySelectorAll("[data-turn]").forEach((b) => b.addEventListener("click", () => turn(Number(b.dataset.turn))));
    },

    choice(panel, finish) {
      const stage = panel.querySelector("[data-stage]");
      panel.querySelectorAll("[data-choice]").forEach((b) => b.addEventListener("click", () => {
        stage.classList.add(`choice-${b.dataset.choice}`);
        finish(b.dataset.choice === "leave"
          ? "She steps off. Whether that was her choice or one more script is the question our conclusion takes up."
          : "She stays, and the train pulls out on schedule. Was that a choice, or the script? Our conclusion asks the same.");
      }));
    }
  };

  panels.forEach((panel, index) => {
    const status = panel.querySelector("[data-status]");
    const say = (t) => { status.textContent = t; };
    tasks[panel.dataset.task]?.(panel, (msg) => complete(index, msg), say);
    panel.querySelector("[data-skip]")?.addEventListener("click", () => complete(index, "Challenge skipped. Here’s the build."));
    panel.querySelector("[data-depart]")?.addEventListener("click", () => goTo(index + 1));
    panel.querySelector("[data-restart]")?.addEventListener("click", () => window.location.reload());
  });

  stations.forEach((s, i) => s.addEventListener("click", () => { if (i !== current) goTo(i); }));
  window.addEventListener("resize", () => placeTrain(current, false));

  // Deep links such as builds.html#stop-2 open that stop.
  const hashStop = /^#stop-(\d)$/.exec(window.location.hash);
  if (hashStop) {
    const target = Math.min(Number(hashStop[1]) - 1, panels.length - 1);
    for (let i = 0; i < target; i++) {
      done.add(i);
      panels[i].querySelector(".stop-content").hidden = false;
      panels[i].querySelector(".stop-task").hidden = true;
    }
    reached = target;
    current = target;
    lineStatus.textContent = `Arrived at ${stations[target].querySelector(".name").textContent}. Complete the challenge to open this build.`;
  }
  render();
  placeTrain(current, false);
})();
