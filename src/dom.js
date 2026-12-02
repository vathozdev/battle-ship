import { Player } from "./index.js";

const startBtn = document.getElementById("start");
const playerBoardContainer = document.getElementById("player-board");
const computerBoardContainer = document.getElementById("computer-board");
let player1;
let player2;

startBtn.addEventListener("click", () => {
  player1 = new Player("Player 1");
  player2 = new Player("Player 2");
  player1.gameBoard.placeAllShips();
  player2.gameBoard.placeAllShips();

  const playerGrid = player1.gameBoard.grid;
  const computerGrid = player2.gameBoard.grid;

  playerGrid.forEach((row, i) => {
    row.forEach((cell, j) => {
      const cellDiv = document.createElement("div");
      cellDiv.classList.add("cell");
      playerBoardContainer.appendChild(cellDiv);
    });
  });
  computerGrid.forEach((row, i) => {
    row.forEach((cell, j) => {
      const cellDiv = document.createElement("div");
      cellDiv.classList.add("cell");
      computerBoardContainer.appendChild(cellDiv);
    });
  });
});
