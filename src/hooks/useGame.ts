import { useReducer } from "react";
import { createInitialState } from "../game/initialState";
import { gameReducer } from "../game/reducer";

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  return {
    state,
    dispatch,
  };
}
