import { Gameboard, Ship } from "./src/index.js";
import { jest } from "@jest/globals";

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

describe("Gameboard receiveAttack", () => {
  test("registers a hit and calls the ship's hit method", () => {
    const board = new Gameboard();
    const mockShip = {
      hit: jest.fn(),
      isSunk: jest.fn().mockReturnValue(false),
    };

    board.grid[2][3].ship = mockShip;

    const result = board.receiveAttack(3, 2);

    expect(result).toBe("hit");
    expect(mockShip.hit).toHaveBeenCalledTimes(1);
    expect(board.grid[2][3].isAttacked).toBe(true);
  });

  test("records a missed attack", () => {
    const board = new Gameboard();

    const result = board.receiveAttack(3, 2);

    expect(result).toBe("miss");
    expect(board.missedAttacks).toContainEqual([3, 2]);
    expect(board.grid[2][3].isAttacked).toBe(true);
  });

  test("does not allow attacking the same cell twice", () => {
    const board = new Gameboard();

    const mockShip = {
      hit: jest.fn(),
      isSunk: jest.fn().mockReturnValue(false),
    };

    board.grid[2][3].ship = mockShip;

    board.receiveAttack(3, 2);
    const secondResult = board.receiveAttack(3, 2);

    expect(secondResult).toBe("invalid");
    expect(mockShip.hit).toHaveBeenCalledTimes(1);
  });

  test("rejects coordinates outside the board", () => {
    const board = new Gameboard();

    expect(board.receiveAttack(-1, 2)).toBe("invalid");
    expect(board.receiveAttack(10, 2)).toBe("invalid");
    expect(board.receiveAttack(2, -1)).toBe("invalid");
    expect(board.receiveAttack(2, 10)).toBe("invalid");
  });
});

describe("areAllShipsSunk", () => {
  test("returns false when the fleet is empty", () => {
    const board = new Gameboard();

    expect(board.areAllShipsSunk()).toBe(false);
  });

  test("returns false when at least one ship is not sunk", () => {
    const board = new Gameboard();
    const ship1 = new Ship(2);
    const ship2 = new Ship(3);

    ship1.hit();
    ship1.hit();

    board.fleet.push(ship1, ship2);

    expect(board.areAllShipsSunk()).toBe(false);
  });

  test("returns true when all ships are sunk", () => {
    const board = new Gameboard();
    const ship1 = new Ship(2);
    const ship2 = new Ship(3);

    ship1.hit();
    ship1.hit();

    ship2.hit();
    ship2.hit();
    ship2.hit();

    board.fleet.push(ship1, ship2);

    expect(board.areAllShipsSunk()).toBe(true);
  });
});

test("returns sunk when the final hit sinks a ship", () => {
  const board = new Gameboard();
  const ship = new Ship(2);

  board.grid[0][0].ship = ship;
  board.grid[0][1].ship = ship;
  board.fleet.push(ship);

  expect(board.receiveAttack(0, 0)).toBe("hit");
  expect(board.receiveAttack(1, 0)).toBe("sunk");
  expect(board.areAllShipsSunk()).toBe(true);
});
