import { Player } from "./index.js";
import "./styles.css";

console.log("dom.js loaded");

const startBtn = document.getElementById("start");
const playerBoardContainer = document.getElementById("player-board");
const computerBoardContainer = document.getElementById("computer-board");
let player1;
let player2;

function renderBoard(grid, container, showShips) {
  grid.forEach((row, i) => {
    row.forEach((cell, j) => {
      const cellDiv = document.createElement("div");
      cellDiv.classList.add("cell");
      cellDiv.dataset.y = i;
      cellDiv.dataset.x = j;
      if (cell.ship !== null && showShips) {
        cellDiv.classList.add("occupied");
      }
      container.appendChild(cellDiv);
    });
  });
}
startBtn.addEventListener("click", () => {
  player1 = new Player("Player 1");
  player2 = new Player("Player 2");
  player1.gameBoard.placeAllShips();
  player2.gameBoard.placeAllShips();

  const playerGrid = player1.gameBoard.grid;
  const computerGrid = player2.gameBoard.grid;

  renderBoard(playerGrid, playerBoardContainer, true);
  renderBoard(computerGrid, computerBoardContainer, false);
});
