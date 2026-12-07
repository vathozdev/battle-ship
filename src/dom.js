import { Player } from "./index.js";
import "./styles.css";

console.log("dom.js loaded");

const startBtn = document.getElementById("start");
const playerBoardContainer = document.getElementById("player-board");
const computerBoardContainer = document.getElementById("computer-board");
const messageElement = document.querySelector("#message-container h2");
const popupContainer = document.getElementById("popup-container");
const playAgainBtn = document.getElementById("play-again");
const popUpMessage = document.querySelector("#popup-container h2");
popupContainer.style.display = "none";

let player1;
let player2;
let gameOver = false;
let isComputerTurn = false;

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
  gameOver = false;
  isComputerTurn = false;
  messageElement.textContent = "Click on the computer's board to attack.";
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
  if (gameOver || isComputerTurn) {
    return;
  }
  const clickedCell = event.target.closest(".cell");

  if (clickedCell === null) {
    return;
  }
  const coordinateX = Number(clickedCell.dataset.x);
  const coordinateY = Number(clickedCell.dataset.y);

  if (
    clickedCell.classList.contains("hit-cell") ||
    clickedCell.classList.contains("miss-cell")
  ) {
    return;
  }

  playRound(coordinateX, coordinateY);
});

function playRound(x, y) {
  const attackedCell = player2.gameBoard.receiveAttack(x, y);
  const clickedCell = computerBoardContainer.querySelector(
    `.cell[data-x="${x}"][data-y="${y}"]`,
  );

  if (attackedCell === "hit" || attackedCell === "sunk") {
    clickedCell.classList.add("hit-cell");
  } else if (attackedCell === "miss") {
    clickedCell.classList.add("miss-cell");
  }

  if (attackedCell !== "invalid") {
    displayMessages("player", attackedCell);
    isComputerTurn = true;
    if (player2.gameBoard.areAllShipsSunk()) {
      displayGameOverMessage("player");
      gameOver = true;
      return;
    }

    setTimeout(() => {
      if (gameOver) {
        isComputerTurn = false;
        return;
      }
      const computerAttackData = player2.computerAttack(player1.gameBoard);
      const computerAttackedCell = playerBoardContainer.querySelector(
        `.cell[data-x="${computerAttackData.x}"][data-y="${computerAttackData.y}"]`,
      );

      if (
        computerAttackData.attackedCell === "hit" ||
        computerAttackData.attackedCell === "sunk"
      ) {
        computerAttackedCell.classList.add("hit-cell");
      } else if (computerAttackData.attackedCell === "miss") {
        computerAttackedCell.classList.add("miss-cell");
      }

      displayMessages("computer", computerAttackData.attackedCell);
      isComputerTurn = false;

      if (player1.gameBoard.areAllShipsSunk()) {
        displayGameOverMessage("computer");
        gameOver = true;
        return;
      }
    }, 2000);
  }
}

function displayMessages(attacker, result) {
  let attackerMsg = "";
  if (attacker === "player") {
    attackerMsg = "You attacked the computer's board.";
  } else if (attacker === "computer") {
    attackerMsg = "The computer attacked your board.";
  }

  let resultMsg = "";
  if (result === "hit") {
    resultMsg = `${attackerMsg} It was a hit!`;
  } else if (result === "miss") {
    resultMsg = `${attackerMsg} It was a miss.`;
  } else if (result === "invalid") {
    resultMsg = `${attackerMsg} Invalid attack.`;
  } else if (result === "sunk") {
    resultMsg = `${attackerMsg} ${attacker === "player" ? "You" : "The computer"} sunk a ship!`;
  }

  messageElement.textContent = resultMsg;
}

function displayGameOverMessage(winner) {
  if (winner === "player") {
    popUpMessage.textContent = "Congratulations! You won!";
  } else if (winner === "computer") {
    popUpMessage.textContent = "Game Over! The computer won.";
  }
  popupContainer.style.display = "flex";
}

playAgainBtn.addEventListener("click", () => {
  popupContainer.style.display = "none";
  startBtn.click();
});
