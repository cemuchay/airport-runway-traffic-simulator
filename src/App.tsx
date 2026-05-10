import { useState } from "react";
import { Engine } from "./components/Engine";
import RadarView from "./components/Radar";
import ControlPanel from "./components/ControlPanel";
import FlightList from "./components/FlightList";
import AlertOverlay from "./components/AlertOverlay";
import GameStateControls from "./components/GameStateControls";
import { useATCStore } from "./store/useATCStore";
import { cn } from "./utils/cn";

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { score, isGameOver, gameTime, planes } = useATCStore();

  // Simple metric calculations
  const activePlanes = planes.length;
  const emergencyCount = planes.filter(p => p.fuel < 20).length;

  return (
    <div className="h-screen w-full bg-slate-950 text-slate-200 flex overflow-hidden font-mono selection:bg-emerald-500/30">
      <Engine />
      <AlertOverlay />
      
      {/* 1. Left Sidebar: Live Traffic Feed */}
      <aside className="w-72 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Live Traffic</h2>
          <GameStateControls />
        </div>
        <FlightList />
        <div className="p-4 mt-auto border-t border-slate-800 bg-slate-900/50 text-[10px] text-slate-500">
          SYSTEM_TIME: {new Date(gameTime * 1000).toISOString().substr(11, 8)}
        </div>
      </aside>

      {/* 2. Main Radar Operations Area */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-20 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 backdrop-blur-md z-10">
          <div>
            <h1 className="text-xl font-black tracking-tighter text-white italic">DNMM / LOS OPS</h1>
            <p className={cn(
              "text-[10px] font-bold uppercase tracking-widest",
              emergencyCount > 0 ? "text-red-500 animate-pulse" : "text-emerald-500"
            )}>
              {emergencyCount > 0 ? `● ${emergencyCount} EMERGENCY INBOUND` : "● AIRSPACE CLEAR"}
            </p>
          </div>
          
          <div className="flex gap-12">
            <div className="text-right">
              <p className="text-[10px] text-slate-500 uppercase font-black">Active Tracks</p>
              <p className="text-2xl font-black text-white leading-none">{activePlanes}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 uppercase font-black">Ops Score</p>
              <p className="text-2xl font-black text-emerald-500 leading-none">{score.toLocaleString()}</p>
            </div>
          </div>
        </header>

        <div className="flex-1 p-6 flex gap-6 overflow-hidden">
          <RadarView selectedId={selectedId} onSelect={setSelectedId} />
          {/* 3. Right Sidebar: Tactical Controls */}
          <ControlPanel selectedId={selectedId} />
        </div>
      </main>

      {/* Critical Failure Overlay */}
      {isGameOver && (
        <div className="fixed inset-0 bg-red-950/90 flex flex-col items-center justify-center z-[100] backdrop-blur-xl animate-in fade-in duration-500">
          <div className="p-12 bg-black border-2 border-red-600 rounded-3xl text-center shadow-[0_0_50px_rgba(220,38,38,0.5)]">
            <h1 className="text-7xl font-black text-red-600 mb-2 tracking-tighter">CRITICAL FAILURE</h1>
            <p className="text-slate-400 mb-8 max-w-md mx-auto text-sm uppercase tracking-widest leading-relaxed">
              Standard separation minima violated or fuel exhaustion detected. Operations suspended by civil aviation authority.
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="px-10 py-4 bg-red-600 text-white font-black rounded-full hover:bg-red-500 transition-all hover:scale-105 active:scale-95 shadow-lg"
            >
              REBOOT SYSTEM
            </button>
          </div>
        </div>
      )}
    </div>
  );
}