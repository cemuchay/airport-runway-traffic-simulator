import { useATCStore } from "../store/useATCStore";
import { Play, Pause, RotateCcw } from "lucide-react";

export default function GameStateControls() {
  const { isPaused, togglePause, resetGame, isGameOver } = useATCStore();

  if (isGameOver) return null;

  return (
    <div className="flex gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800">
      <button 
        onClick={togglePause}
        className="p-2 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white"
        title={isPaused ? "Resume" : "Pause"}
      >
        {isPaused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}
      </button>
      
      <button 
        onClick={() => {
          if(confirm("Reset simulation?")) resetGame();
        }}
        className="p-2 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-red-400"
        title="Reset"
      >
        <RotateCcw size={20} />
      </button>
    </div>
  );
}