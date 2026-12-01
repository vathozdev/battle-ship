console.log("template works");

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
}
