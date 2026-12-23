export type PlayerId = 1 | 2;

export type Board = number[];

export interface Player {
  id: PlayerId;
  score: number;
}

export type GameStatus = "playing" | "finished";

export interface GameState {
  board: Board;
  players: Record<PlayerId, Player>;
  currentPlayer: PlayerId;
  status: GameStatus;
  winner: PlayerId | null;
}

export type GameAction =
  | {
      type: "PLAY_HOLE";
      holeIndex: number;
    }
  | {
      type: "RESTART";
    };
