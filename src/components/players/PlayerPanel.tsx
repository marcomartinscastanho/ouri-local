import type { Player } from "../../game/types";

interface PlayerPanelProps {
  player: Player;
  isCurrent: boolean;
}

export function PlayerPanel({ player, isCurrent }: PlayerPanelProps) {
  return (
    <div className={`player-panel player-${player.id} ${isCurrent ? "active" : ""}`}>
      <span>Player {player.id}</span>
      <strong>{player.score}</strong>
      {isCurrent && <small>Your turn</small>}
    </div>
  );
}
