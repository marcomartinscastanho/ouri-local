import type { GameState } from "./types";

export function createInitialState(): GameState {
  return {
    board: Array(12).fill(4),
    players: {
      1: { id: 1, score: 0 },
      2: { id: 2, score: 0 },
    },
    currentPlayer: 1,
    status: "playing",
    winner: null,
  };
}
