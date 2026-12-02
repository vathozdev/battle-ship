import { Gameboard } from "./src/index.js";

describe("Gameboard ship placement", () => {
  test("places all five ships", () => {
    const board = new Gameboard();

    board.placeAllShips();

    expect(board.fleet).toHaveLength(5);
  });

  test("places all 17 ship cells on the board", () => {
    const board = new Gameboard();

    board.placeAllShips();

    const occupiedCells = board.grid
      .flat()
      .filter((cell) => cell.ship !== null);

    expect(occupiedCells).toHaveLength(17);
  });

  test("places every ship completely", () => {
    const board = new Gameboard();

    board.placeAllShips();

    const occupiedCells = board.grid
      .flat()
      .filter((cell) => cell.ship !== null);

    board.fleet.forEach((ship) => {
      const shipCells = occupiedCells.filter((cell) => cell.ship === ship);

      expect(shipCells).toHaveLength(ship.length);
    });
  });

  test("creates the expected ship lengths", () => {
    const board = new Gameboard();

    board.placeAllShips();

    const lengths = board.fleet
      .map((ship) => ship.length)
      .sort((a, b) => a - b);

    expect(lengths).toEqual([2, 3, 3, 4, 5]);
  });
});
