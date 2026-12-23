import { describe, expect, it } from "vitest";

import { distributePieces, getEligibleMoves, getHoleOwner, getPlayerHoles, hasPieces } from "./rules";

import type { GameState, PlayerId } from "./types";

// Helper to create custom game states for testing.
function createState(board: number[], currentPlayer: PlayerId = 1): GameState {
  return {
    board,
    players: {
      1: { id: 1, score: 0 },
      2: { id: 2, score: 0 },
    },
    currentPlayer,
    status: "playing",
    winner: null,
  };
}

describe("getEligibleMoves", () => {
  it("only allows non-empty holes on the current player side", () => {
    const state = createState([4, 0, 2, 0, 0, 1, 3, 4, 4, 4, 4, 4]);
    expect(getEligibleMoves(state)).toEqual([0, 2]);
  });

  it("does not allow holes with 1 piece when another hole has more than 1", () => {
    const state = createState([1, 1, 3, 0, 0, 0, 4, 4, 4, 4, 4, 4]);
    expect(getEligibleMoves(state)).toEqual([2]);
  });

  it("allows holes with 1 piece if all non-empty holes have exactly 1", () => {
    const state = createState([1, 1, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4]);
    expect(getEligibleMoves(state)).toEqual([0, 1]);
  });

  it("does not apply the single-piece restriction to the opponent side", () => {
    const state = createState([1, 1, 0, 0, 0, 0, 1, 3, 4, 4, 4, 4]);
    expect(getEligibleMoves(state)).toEqual([0, 1]);
  });

  it("returns an empty array if the current player has no pieces", () => {
    const state = createState([0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4]);
    expect(getEligibleMoves(state)).toEqual([]);
  });

  it("only allows moves that feed the opponent when their side is empty", () => {
    const state = createState([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    // Hole 0 distributes one piece into hole 1,
    // not the opponent's side.
    expect(getEligibleMoves(state)).toEqual([0]);
  });

  it("restricts moves to those that feed the opponent when possible", () => {
    const state = createState([1, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0]);
    // Hole 0 cannot feed the opponent.
    // Hole 5 can feed the opponent.
    expect(getEligibleMoves(state)).toEqual([5]);
  });

  it("allows normal moves if no move can feed the opponent", () => {
    const state = createState([1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(getEligibleMoves(state)).toEqual([0, 1]);
  });

  it("applies the single-piece restriction before the feeding restriction", () => {
    const state = createState([1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    // Hole 0 is ineligible because hole 1 has more than 1.
    // Hole 1 is the only eligible move and feeds the opponent.
    expect(getEligibleMoves(state)).toEqual([1]);
  });

  it("evaluates the current player correctly when player 2 plays", () => {
    const state = createState([4, 4, 4, 4, 4, 4, 1, 2, 0, 0, 0, 0], 2);
    expect(getEligibleMoves(state)).toEqual([7]);
  });
});

describe("distributePieces", () => {
  it("empties the starting hole", () => {
    const board = [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const result = distributePieces(board, 0);
    expect(result[0]).toBe(0);
  });

  it("distributes pieces one by one in circular order", () => {
    const board = [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const result = distributePieces(board, 0);
    expect(result).toEqual([0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it("wraps around the board", () => {
    const board = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4];
    const result = distributePieces(board, 11);
    expect(result).toEqual([1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it("skips the starting hole when completing a circuit", () => {
    const board = [11, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const result = distributePieces(board, 0);
    expect(result).toEqual([0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  });

  it("preserves the total number of pieces", () => {
    const board = [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
    const result = distributePieces(board, 2);
    expect(result.reduce((sum, n) => sum + n, 0)).toBe(48);
  });

  it("does not mutate the original board", () => {
    const board = [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const original = [...board];
    distributePieces(board, 0);
    expect(board).toEqual(original);
  });
});

describe("getPlayerHoles", () => {
  it("returns player 1 holes", () => {
    expect(getPlayerHoles(1)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("returns player 2 holes", () => {
    expect(getPlayerHoles(2)).toEqual([6, 7, 8, 9, 10, 11]);
  });
});

describe("getHoleOwner", () => {
  it("identifies player 1 holes", () => {
    for (let i = 0; i < 6; i++) {
      expect(getHoleOwner(i)).toBe(1);
    }
  });

  it("identifies player 2 holes", () => {
    for (let i = 6; i < 12; i++) {
      expect(getHoleOwner(i)).toBe(2);
    }
  });
});

describe("hasPieces", () => {
  it("returns true when player has pieces", () => {
    const board = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    expect(hasPieces(board, 1)).toBe(true);
  });

  it("returns false when player has no pieces", () => {
    const board = [0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4];
    expect(hasPieces(board, 1)).toBe(false);
  });
});
