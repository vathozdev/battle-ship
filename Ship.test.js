import { Ship } from "./src/index.js";

describe("Ship", () => {
  test("starts with zero hits", () => {
    const ship = new Ship(3);

    expect(ship.hits).toBe(0);
  });

  test("increases its hit count when hit", () => {
    const ship = new Ship(3);

    ship.hit();

    expect(ship.hits).toBe(1);
  });

  test("does not exceed its length when hit repeatedly", () => {
    const ship = new Ship(2);

    ship.hit();
    ship.hit();
    ship.hit();

    expect(ship.hits).toBe(2);
  });

  test("is not sunk before reaching its hit limit", () => {
    const ship = new Ship(3);

    ship.hit();

    expect(ship.isSunk()).toBe(false);
  });

  test("is sunk when its hits equal its length", () => {
    const ship = new Ship(2);

    ship.hit();
    ship.hit();

    expect(ship.isSunk()).toBe(true);
  });
});
