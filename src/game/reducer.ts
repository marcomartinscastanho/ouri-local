import type { GameAction, GameState } from "./types";

import { createInitialState } from "./initialState";

import { applyMove, getEligibleMoves } from "./rules";

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "PLAY_HOLE": {
      if (state.status !== "playing") {
        return state;
      }

      const eligibleMoves = getEligibleMoves(state);

      if (!eligibleMoves.includes(action.holeIndex)) {
        return state;
      }

      return applyMove(state, action.holeIndex);
    }

    case "RESTART":
      return createInitialState();

    default:
      return state;
  }
}
