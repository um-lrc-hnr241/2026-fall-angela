const trainButton = document.querySelector("#train-trigger");
const train = document.querySelector("#frontier-train");
const trainStatus = document.querySelector("#train-status");

if (trainButton && train && trainStatus) {
  trainButton.addEventListener("click", () => {
    trainButton.disabled = true;
    trainStatus.textContent = "Choo choo! The train is rolling forward across the frontier.";
    train.classList.remove("is-moving");
    void train.offsetWidth;
    train.classList.add("is-moving");

    let finished = false;
    const finishCrossing = () => {
      if (finished) return;
      finished = true;
      train.classList.remove("is-moving");
      trainButton.disabled = false;
      trainStatus.textContent = "The train has crossed the frontier. Send it through again whenever you like.";
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.setTimeout(finishCrossing, 1200);
    } else {
      train.addEventListener("animationend", finishCrossing, { once: true });
      window.setTimeout(finishCrossing, 4500);
    }
  });
}
