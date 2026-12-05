import { Player } from "./index.js";
import "./styles.css";

console.log("dom.js loaded");

const startBtn = document.getElementById("start");
const playerBoardContainer = document.getElementById("player-board");
const computerBoardContainer = document.getElementById("computer-board");
let player1;
let player2;

function renderBoard(grid, fleet, container, showShips) {
  grid.forEach((row, i) => {
    row.forEach((cell, j) => {
      const cellDiv = document.createElement("div");
      cellDiv.classList.add("cell");
      cellDiv.dataset.y = i;
      cellDiv.dataset.x = j;
      if (cell.ship !== null && showShips) {
        cellDiv.classList.add("occupied");
        const shipIndex = fleet.indexOf(cell.ship);
        if (shipIndex !== -1) {
          cellDiv.classList.add(`ship-${shipIndex + 1}`);
        }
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

  playerBoardContainer.replaceChildren();
  computerBoardContainer.replaceChildren();

  renderBoard(playerGrid, player1.gameBoard.fleet, playerBoardContainer, true);

  renderBoard(
    computerGrid,
    player2.gameBoard.fleet,
    computerBoardContainer,
    false,
  );
});

computerBoardContainer.addEventListener("click", (event) => {
  const clickedCell = event.target.closest(".cell");

  if (clickedCell === null) {
    return;
  } else {
    const coordinateX = Number(clickedCell.dataset.x);
    const coordinateY = Number(clickedCell.dataset.y);

    if (
      clickedCell.classList.contains("hit-cell") ||
      clickedCell.classList.contains("miss-cell")
    ) {
      return;
    }

    const attackedCell = player2.gameBoard.receiveAttack(
      coordinateX,
      coordinateY,
    );

    if (attackedCell === "hit") {
      clickedCell.classList.add("hit-cell");
    } else if (attackedCell === "miss") {
      clickedCell.classList.add("miss-cell");
    }

    if (attackedCell !== "invalid") {
      const computerAttackData = player2.computerAttack(player1.gameBoard);

      const computerAttackedCell = playerBoardContainer.querySelector(
        `.cell[data-x="${computerAttackData.x}"][data-y="${computerAttackData.y}"]`,
      );

      if (computerAttackData.attackedCell === "hit") {
        computerAttackedCell.classList.add("hit-cell");
      } else if (computerAttackData.attackedCell === "miss") {
        computerAttackedCell.classList.add("miss-cell");
      }
    }
  }
});

function playRound(x, y) {
  const attackedCell = player2.gameBoard.receiveAttack(x, y);
  const clickedCell = computerBoardContainer.querySelector(
    `.cell[data-x="${x}"][data-y="${y}"]`,
  );

  if (attackedCell === "hit") {
    clickedCell.classList.add("hit-cell");
  } else if (attackedCell === "miss") {
    clickedCell.classList.add("miss-cell");
  }

  if (attackedCell !== "invalid") {
    if (player2.gameBoard.areAllShipsSunk()) {
      return;
    }
    const computerAttackData = player2.computerAttack(player1.gameBoard);

    const computerAttackedCell = playerBoardContainer.querySelector(
      `.cell[data-x="${computerAttackData.x}"][data-y="${computerAttackData.y}"]`,
    );

    if (computerAttackData.attackedCell === "hit") {
      computerAttackedCell.classList.add("hit-cell");
    } else if (computerAttackData.attackedCell === "miss") {
      computerAttackedCell.classList.add("miss-cell");
    }
    if (player1.gameBoard.areAllShipsSunk()) {
      return;
    }
  }
}
