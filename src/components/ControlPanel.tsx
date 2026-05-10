import { Timer } from "lucide-react";
import { useATCStore } from "../store/useATCStore";

export default function ControlPanel({ selectedId }: { selectedId: string | null }) {
  const { planes, runways, assignRunway } = useATCStore();
  const selectedPlane = planes.find(p => p.id === selectedId);

  return (
    <div className="w-80 bg-slate-950 border-l border-slate-800 p-4 flex flex-col gap-6">
      <section>
        <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Runway Status</h2>
        <div className="space-y-3">
          {runways.map(r => (
            <div key={r.id} className="bg-slate-900 p-3 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-300">{r.name}</span>
                {r.isOccupied ? (
                  <span className="text-[10px] text-orange-500 flex items-center gap-1 uppercase">
                    <Timer size={12} /> {r.cooldown}s
                  </span>
                ) : (
                  <span className="text-[10px] text-emerald-500 uppercase font-bold">Clear</span>
                )}
              </div>
              {/* Assign Button */}
              {selectedPlane && !r.isOccupied && (
                <button 
                  onClick={() => assignRunway(selectedPlane.id, r.id)}
                  className="w-full mt-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded transition-colors uppercase"
                >
                  Clear to {selectedPlane.type === 'arrival' ? 'Land' : 'Takeoff'}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="flex-1">
        <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Flight Info</h2>
        {selectedPlane ? (
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 animate-in fade-in slide-in-from-right-4">
            <h3 className="text-2xl font-black text-white mb-1">{selectedPlane.callsign}</h3>
            <p className="text-xs text-slate-400 uppercase mb-4">{selectedPlane.status}</p>
            
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950 p-2 rounded">
                <p className="text-slate-500 mb-1 uppercase">Fuel</p>
                <p className={selectedPlane.fuel < 20 ? "text-red-500 font-bold" : "text-white"}>
                  {Math.floor(selectedPlane.fuel)}%
                </p>
              </div>
              <div className="bg-slate-950 p-2 rounded">
                <p className="text-slate-500 mb-1 uppercase">Pax</p>
                <p className="text-white">{selectedPlane.passengers}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-32 border-2 border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-600 text-xs italic">
            Select a plane on radar
          </div>
        )}
      </section>
    </div>
  );
}

