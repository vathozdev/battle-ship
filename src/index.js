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
    let x = Math.floor(Math.random() * 10);
    let y = Math.floor(Math.random() * 10);

    while (opponentBoard.grid[y][x].isAttacked) {
      x = Math.floor(Math.random() * 10);
      y = Math.floor(Math.random() * 10);
    }

    const attackedCell = opponentBoard.receiveAttack(x, y);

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
