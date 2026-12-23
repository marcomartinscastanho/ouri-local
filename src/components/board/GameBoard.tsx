import type { Board } from "../../game/types";
import { BoardCell } from "./BoardCell";

interface GameBoardProps {
  board: Board;
  eligibleMoves: number[];
  onPlay: (index: number) => void;
}

export function GameBoard({ board, eligibleMoves, onPlay }: GameBoardProps) {
  const player1Holes = [0, 1, 2, 3, 4, 5];
  const player2Holes = [11, 10, 9, 8, 7, 6];

  const renderSide = (holes: number[], player: number) => (
    <div className={`board-side player-${player}`}>
      <div className="side-label">Player {player}</div>

      {holes.map((index) => (
        <BoardCell
          key={index}
          index={index}
          pieces={board[index]}
          isEligible={eligibleMoves.includes(index)}
          onClick={() => onPlay(index)}
        />
      ))}
    </div>
  );

  return (
    <div className="game-board">
      {renderSide(player1Holes, 1)}
      {renderSide(player2Holes, 2)}
    </div>
  );
}
