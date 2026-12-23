interface BoardCellProps {
  index: number;
  pieces: number;
  isEligible: boolean;
  onClick: () => void;
}

export function BoardCell({ index, pieces, isEligible, onClick }: BoardCellProps) {
  return (
    <button
      className={`board-cell ${isEligible ? "eligible" : ""}`}
      disabled={!isEligible}
      onClick={onClick}
      aria-label={`Hole ${index + 1}, ${pieces} pieces`}
    >
      <span className="piece-count">{pieces > 0 ? pieces : ""}</span>
    </button>
  );
}
