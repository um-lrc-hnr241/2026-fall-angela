const board = document.querySelector("#game-board");
const controls = document.querySelector("#game-controls");
const status = document.querySelector("#game-status");
const resetButton = document.querySelector("#game-reset");
const finale = document.querySelector("#krish-finale");

if (board && controls && status && resetButton && finale) {
  const columnsCount = 4;
  const columnCapacity = 5;
  const fruits = [
    { name: "Cherry", emoji: "🍒" },
    { name: "Strawberry", emoji: "🍓" },
    { name: "Orange", emoji: "🍊" },
    { name: "Lemon", emoji: "🍋" },
    { name: "Watermelon", emoji: "🍉" },
    { name: "Krish", emoji: "✨" }
  ];
  let columns = [];
  let finished = false;

  const render = () => {
    board.replaceChildren();
    controls.replaceChildren();

    columns.forEach((column, index) => {
      const columnElement = document.createElement("div");
      const contents = column.length
        ? column.map((rank) => fruits[rank].name).join(", ")
        : "empty";
      columnElement.className = "game-column";
      columnElement.setAttribute("role", "group");
      columnElement.setAttribute("aria-label", `Column ${index + 1}: ${contents}`);

      column.forEach((rank) => {
        const fruit = document.createElement("span");
        fruit.className = "game-fruit";
        fruit.setAttribute("aria-hidden", "true");
        fruit.textContent = fruits[rank].emoji;
        columnElement.append(fruit);
      });
      board.append(columnElement);

      const dropButton = document.createElement("button");
      dropButton.type = "button";
      dropButton.textContent = `Drop in column ${index + 1}`;
      dropButton.setAttribute("aria-label", `Drop a cherry in column ${index + 1}`);
      dropButton.disabled = finished || column.length >= columnCapacity;
      dropButton.addEventListener("click", () => dropFruit(index));
      controls.append(dropButton);
    });
  };

  const dropFruit = (columnIndex) => {
    if (finished) return;

    const column = columns[columnIndex];
    if (column.length >= columnCapacity) return;
    column.push(0);

    while (column.length > 1 && column.at(-1) === column.at(-2)) {
      const mergedRank = column.pop();
      column.pop();
      const nextRank = mergedRank + 1;
      column.push(nextRank);
      if (nextRank === fruits.length - 1) {
        finished = true;
        status.textContent = "You merged your way to Krish! The rigid grid is conquered.";
        finale.hidden = false;
        break;
      }
    }

    if (!finished && columns.every((stack) => stack.length >= columnCapacity)) {
      finished = true;
      status.textContent = "Every column is full. Start over and try a different arrangement.";
    } else if (!finished) {
      status.textContent = "Cherry dropped. Matching fruit in the same column merges into a bigger fruit.";
    }
    render();
  };

  const startOver = () => {
    columns = Array.from({ length: columnsCount }, () => []);
    finished = false;
    finale.hidden = true;
    status.textContent = "Choose a column to drop your first cherry.";
    render();
  };

  resetButton.addEventListener("click", startOver);
  startOver();
}
