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
    let targetMode = this.targetMemory.length > 0;
    let x;
    let y;

    const chooseRandomTarget = () => {
      x = Math.floor(Math.random() * 10);
      y = Math.floor(Math.random() * 10);

      while (opponentBoard.grid[y][x].isAttacked) {
        x = Math.floor(Math.random() * 10);
        y = Math.floor(Math.random() * 10);
      }
    };

    if (!targetMode) {
      chooseRandomTarget();
    } else {
      const hits = this.targetMemory.filter(
        (record) => record.condition === "hit",
      );

      if (hits.length === 0) {
        this.targetMemory.length = 0;
        targetMode = false;
        chooseRandomTarget();
      } else {
        let possibleTargets = [];

        if (hits.length === 1) {
          const [hitX, hitY] = hits[0].coordinate;

          possibleTargets = [
            [hitX - 1, hitY],
            [hitX + 1, hitY],
            [hitX, hitY - 1],
            [hitX, hitY + 1],
          ];
        } else {
          const coordinates = hits.map((hit) => hit.coordinate);
          const sameRow = coordinates.every(
            ([hitX, hitY]) => hitY === coordinates[0][1],
          );

          if (sameRow) {
            const hitXs = coordinates.map(([hitX]) => hitX);
            const minX = Math.min(...hitXs);
            const maxX = Math.max(...hitXs);
            const hitY = coordinates[0][1];

            possibleTargets = [
              [minX - 1, hitY],
              [maxX + 1, hitY],
            ];
          } else {
            const hitYs = coordinates.map(([, hitY]) => hitY);
            const minY = Math.min(...hitYs);
            const maxY = Math.max(...hitYs);
            const hitX = coordinates[0][0];

            possibleTargets = [
              [hitX, minY - 1],
              [hitX, maxY + 1],
            ];
          }
        }

        const validTargets = possibleTargets.filter(
          ([targetX, targetY]) =>
            targetX >= 0 &&
            targetX < 10 &&
            targetY >= 0 &&
            targetY < 10 &&
            !opponentBoard.grid[targetY][targetX].isAttacked,
        );

        if (validTargets.length > 0) {
          const randomIndex = Math.floor(Math.random() * validTargets.length);
          [x, y] = validTargets[randomIndex];
        } else {
          this.targetMemory.length = 0;
          targetMode = false;
          chooseRandomTarget();
        }
      }
    }

    const attackedCell = opponentBoard.receiveAttack(x, y);

    if (attackedCell === "sunk") {
      this.targetMemory.length = 0;
    } else if (attackedCell === "hit" || targetMode) {
      this.targetMemory.push(this.createAttackRecord([x, y], attackedCell));
    }

    const attackData = {
      x,
      y,
      attackedCell,
    };

    return attackData;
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
