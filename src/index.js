class Ship {
  constructor(length) {
    this.length = length;
    this.hits = 0;
  }

  hit() {
    if (this.hits < this.length) {
      this.hits++;
    }
  }

  isSunk() {
    return this.hits === this.length;
  }
}

class Gameboard {
  constructor() {
    this.grid = [];
    this.missedAttacks = [];

    for (let y = 0; y < 10; y++) {
      const row = [];
      for (let x = 0; x < 10; x++) {
        row.push({
          ship: null,
          isAttacked: false,
        });
      }
      this.grid.push(row);
    }

    this.fleet = [];
  }

  placeAllShips() {
    const lengths = [5, 4, 3, 3, 2];
    const ships = lengths.map((length) => new Ship(length));

    ships.forEach((ship) => {
      this.placeShip(ship);
    });
  }

  placeShip(ship) {
    const orientation = Math.floor(Math.random() * 2);
    let validPosition;
    let randomX;
    let randomY;
    if (orientation === 0) {
      do {
        randomX = Math.floor(Math.random() * (10 - ship.length + 1));
        randomY = Math.floor(Math.random() * 10);
        validPosition = true;

        for (let i = 0; i < ship.length; i++) {
          if (this.grid[randomY][randomX + i].ship !== null) {
            validPosition = false;
            break;
          }
        }

        if (validPosition) {
          for (let i = 0; i < ship.length; i++) {
            this.grid[randomY][randomX + i].ship = ship;
          }
        }
      } while (!validPosition);
    } else {
      do {
        randomY = Math.floor(Math.random() * (10 - ship.length + 1));
        randomX = Math.floor(Math.random() * 10);
        validPosition = true;

        for (let i = 0; i < ship.length; i++) {
          if (this.grid[randomY + i][randomX].ship !== null) {
            validPosition = false;
            break;
          }
        }

        if (validPosition) {
          for (let i = 0; i < ship.length; i++) {
            this.grid[randomY + i][randomX].ship = ship;
          }
        }
      } while (!validPosition);
    }

    this.fleet.push(ship);
  }

  receiveAttack(x, y) {
    if (x < 0 || x > 9 || y < 0 || y > 9) {
      return "invalid";
    }
    if (this.grid[y][x].isAttacked === true) {
      return "invalid";
    }
    this.grid[y][x].isAttacked = true;

    if (this.grid[y][x].ship !== null) {
      this.grid[y][x].ship.hit();
      if (this.grid[y][x].ship.isSunk()) {
        return "sunk";
      }
      return "hit";
    } else {
      this.missedAttacks.push([x, y]);
      return "miss";
    }
  }

  areAllShipsSunk() {
    if (this.fleet.length === 0) {
      return false;
    } else {
      return this.fleet.every((ship) => ship.isSunk());
    }
  }
}

class Player {
  constructor(player) {
    this.player = player;
    this.gameBoard = new Gameboard();
    this.targetMemory = [];
  }

  computerAttack(opponentBoard) {
    let x;
    let y;

    const isValidUnattacked = (targetX, targetY) =>
      targetX >= 0 &&
      targetX < 10 &&
      targetY >= 0 &&
      targetY < 10 &&
      !opponentBoard.grid[targetY][targetX].isAttacked;

    const chooseRandomTarget = () => {
      const availableCells = [];

      for (let row = 0; row < 10; row++) {
        for (let col = 0; col < 10; col++) {
          if (!opponentBoard.grid[row][col].isAttacked) {
            availableCells.push([col, row]);
          }
        }
      }

      if (availableCells.length === 0) return false;

      const randomIndex = Math.floor(Math.random() * availableCells.length);
      [x, y] = availableCells[randomIndex];
      return true;
    };

    const activeHits = this.targetMemory.filter((record) => {
      if (record.condition !== "hit") return false;
      const [hitX, hitY] = record.coordinate;
      const cell = opponentBoard.grid[hitY][hitX];
      return !cell.ship || !cell.ship.isSunk();
    });

    if (activeHits.length === 0) {
      this.targetMemory.length = 0;
      if (!chooseRandomTarget()) return null;
    } else {
      let possibleTargets = [];

      if (activeHits.length === 1) {
        const [hitX, hitY] = activeHits[0].coordinate;
        possibleTargets = [
          [hitX - 1, hitY],
          [hitX + 1, hitY],
          [hitX, hitY - 1],
          [hitX, hitY + 1],
        ];
      } else {
        const coordinates = activeHits.map((hit) => hit.coordinate);
        const sameRow = coordinates.every(
          ([, hitY]) => hitY === coordinates[0][1],
        );
        const sameCol = coordinates.every(
          ([hitX]) => hitX === coordinates[0][0],
        );

        if (sameRow) {
          const hitXs = coordinates.map(([hitX]) => hitX);
          const hitY = coordinates[0][1];
          possibleTargets = [
            [Math.min(...hitXs) - 1, hitY],
            [Math.max(...hitXs) + 1, hitY],
          ];
        } else if (sameCol) {
          const hitYs = coordinates.map(([, hitY]) => hitY);
          const hitX = coordinates[0][0];
          possibleTargets = [
            [hitX, Math.min(...hitYs) - 1],
            [hitX, Math.max(...hitYs) + 1],
          ];
        } else {
          coordinates.forEach(([hitX, hitY]) => {
            possibleTargets.push(
              [hitX - 1, hitY],
              [hitX + 1, hitY],
              [hitX, hitY - 1],
              [hitX, hitY + 1],
            );
          });
        }
      }

      const validTargets = possibleTargets.filter(([targetX, targetY]) =>
        isValidUnattacked(targetX, targetY),
      );

      if (validTargets.length > 0) {
        const randomIndex = Math.floor(Math.random() * validTargets.length);
        [x, y] = validTargets[randomIndex];
      } else {
        const fallbackTargets = [];
        activeHits.forEach(({ coordinate: [hitX, hitY] }) => {
          fallbackTargets.push(
            [hitX - 1, hitY],
            [hitX + 1, hitY],
            [hitX, hitY - 1],
            [hitX, hitY + 1],
          );
        });

        const validFallbacks = fallbackTargets.filter(([targetX, targetY]) =>
          isValidUnattacked(targetX, targetY),
        );

        if (validFallbacks.length > 0) {
          const randomIndex = Math.floor(Math.random() * validFallbacks.length);
          [x, y] = validFallbacks[randomIndex];
        } else if (!chooseRandomTarget()) {
          return null;
        }
      }
    }

    const attackedCell = opponentBoard.receiveAttack(x, y);

    if (attackedCell === "hit") {
      this.targetMemory.push(this.createAttackRecord([x, y], attackedCell));
    } else if (attackedCell === "sunk") {
      this.targetMemory = this.targetMemory.filter((record) => {
        const [hitX, hitY] = record.coordinate;
        const cell = opponentBoard.grid[hitY][hitX];
        return cell.ship && !cell.ship.isSunk();
      });
    }

    return {
      x,
      y,
      attackedCell,
    };
  }

  createAttackRecord([x, y], condition) {
    const targetMemory = {
      coordinate: [x, y],
      condition: condition,
    };
    return targetMemory;
  }
}

export { Gameboard, Ship, Player };
