import { useATCStore } from "../store/useATCStore";
import { cn } from "../utils/cn";

export default function FlightList() {
  const planes = useATCStore((state) => state.planes);

  return (
    <div className="w-64 border-r border-slate-800 overflow-y-auto p-4">
      <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Active Traffic</h2>
      <div className="space-y-2">
        {planes.map(p => (
          <div 
            key={p.id} 
            className={cn(
              "p-2 rounded border transition-colors",
              p.status === 'landing' ? "bg-emerald-950/20 border-emerald-800" : "bg-slate-900 border-slate-800",
              p.fuel < 20 && "border-red-600 animate-pulse"
            )}
          >
            <div className="flex justify-between text-xs font-bold">
              <span>{p.callsign}</span>
              <span className={p.fuel < 20 ? "text-red-500" : "text-slate-400"}>
                {Math.floor(p.fuel)}%
              </span>
            </div>
            <div className="text-[10px] uppercase text-slate-500 mt-1">
              {p.type} • {p.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}