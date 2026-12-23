import type { Board, GameState, PlayerId } from "./types";

export const BOARD_SIZE = 12;
export const HOLES_PER_PLAYER = 6;
export const WINNING_SCORE = 25;

export function getPlayerHoles(player: PlayerId): number[] {
  const start = player === 1 ? 0 : 6;

  return Array.from({ length: HOLES_PER_PLAYER }, (_, i) => start + i);
}

export function getHoleOwner(index: number): PlayerId {
  return index < 6 ? 1 : 2;
}

export function getOpponent(player: PlayerId): PlayerId {
  return player === 1 ? 2 : 1;
}

export function hasPieces(board: Board, player: PlayerId): boolean {
  return getPlayerHoles(player).some((index) => board[index] > 0);
}

export function getEligibleMoves(state: GameState): number[] {
  const playerHoles = getPlayerHoles(state.currentPlayer);

  // Basic rule: only non-empty holes can be played.
  let eligibleMoves = playerHoles.filter((index) => state.board[index] > 0);

  // Rule 1:
  // If the player has holes with more than one piece,
  // they cannot play holes containing only one piece.
  const hasMultiPieceHole = eligibleMoves.some((index) => state.board[index] > 1);

  if (hasMultiPieceHole) {
    eligibleMoves = eligibleMoves.filter((index) => state.board[index] > 1);
  }

  // Rule 2:
  // If the opponent has no pieces, the player must
  // choose a move that puts pieces on the opponent's side,
  // whenever such a move exists.
  const opponent = getOpponent(state.currentPlayer);

  const opponentHasPieces = hasPieces(state.board, opponent);

  if (!opponentHasPieces) {
    const movesThatFeedOpponent = eligibleMoves.filter((index) => {
      const resultingBoard = distributePieces(state.board, index);

      return hasPieces(resultingBoard, opponent);
    });

    if (movesThatFeedOpponent.length > 0) {
      eligibleMoves = movesThatFeedOpponent;
    }
  }

  return eligibleMoves;
}

export function distributePieces(board: Board, startIndex: number): Board {
  const resultingBoard = [...board];

  const pieces = resultingBoard[startIndex];
  resultingBoard[startIndex] = 0;

  let currentIndex = startIndex;

  for (let i = 0; i < pieces; i++) {
    currentIndex = (currentIndex + 1) % BOARD_SIZE;

    // Always skip the starting hole.
    if (currentIndex === startIndex) {
      currentIndex = (currentIndex + 1) % BOARD_SIZE;
    }

    resultingBoard[currentIndex]++;
  }

  return resultingBoard;
}

export function applyMove(state: GameState, startIndex: number): GameState {
  const board = distributePieces(state.board, startIndex);

  // The final hole can be found by calculating
  // where the last piece was placed.
  const pieces = state.board[startIndex];

  let currentIndex = startIndex;

  for (let i = 0; i < pieces; i++) {
    currentIndex = (currentIndex + 1) % BOARD_SIZE;

    if (currentIndex === startIndex) {
      currentIndex = (currentIndex + 1) % BOARD_SIZE;
    }
  }

  // Capture starting from the last hole.
  const opponent = getOpponent(state.currentPlayer);
  let captured = 0;
  let captureIndex = currentIndex;

  while (getHoleOwner(captureIndex) === opponent && (board[captureIndex] === 2 || board[captureIndex] === 3)) {
    captured += board[captureIndex];
    board[captureIndex] = 0;

    // Check the previous hole in sowing order.
    captureIndex = (captureIndex - 1 + BOARD_SIZE) % BOARD_SIZE;
  }

  // Update score.
  const players = {
    ...state.players,
    [state.currentPlayer]: {
      ...state.players[state.currentPlayer],
      score: state.players[state.currentPlayer].score + captured,
    },
  };

  // Check winning condition.
  const winner = players[state.currentPlayer].score >= WINNING_SCORE ? state.currentPlayer : null;

  if (winner !== null) {
    return {
      ...state,
      board,
      players,
      status: "finished",
      winner,
    };
  }

  // Switch players.
  const nextPlayer = getOpponent(state.currentPlayer);

  // A player with no available pieces must skip.
  const currentPlayer = hasPieces(board, nextPlayer) ? nextPlayer : state.currentPlayer;

  return {
    ...state,
    board,
    players,
    currentPlayer,
  };
}
