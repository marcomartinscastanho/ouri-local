import { useGame } from "./hooks/useGame";

import { getEligibleMoves } from "./game/rules";

import "./App.css";
import { GameBoard } from "./components/board/GameBoard";
import { PlayerPanel } from "./components/players/PlayerPanel";

function App() {
  const { state, dispatch } = useGame();

  const eligibleMoves = getEligibleMoves(state);

  return (
    <main className="app">
      <header className="app-header">
        <h1>Ouri</h1>

        <button
          className="restart-button"
          onClick={() => {
            if (window.confirm("Restart the game?")) {
              dispatch({ type: "RESTART" });
            }
          }}
        >
          Restart
        </button>
      </header>

      <section className="game-container">
        <div className="players-container">
          <PlayerPanel player={state.players[1]} isCurrent={state.currentPlayer === 1 && state.status === "playing"} />

          <PlayerPanel player={state.players[2]} isCurrent={state.currentPlayer === 2 && state.status === "playing"} />
        </div>

        <GameBoard
          board={state.board}
          eligibleMoves={eligibleMoves}
          onPlay={(index: number) =>
            dispatch({
              type: "PLAY_HOLE",
              holeIndex: index,
            })
          }
        />

        {state.status === "finished" && <div className="game-result">Player {state.winner} wins!</div>}
      </section>
    </main>
  );
}

export default App;
