import { AlertCircle, Plane as PlaneIcon } from 'lucide-react';
import { useATCStore } from '../store/useATCStore';
import { cn } from '../utils/cn';

interface RadarViewProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function RadarView({ selectedId, onSelect }: RadarViewProps) {
  const { planes, runways } = useATCStore();

  return (
    <div className="relative flex-1 bg-[#020617] rounded-[2rem] border border-slate-800 overflow-hidden shadow-2xl shadow-emerald-500/5">
      {/* 1. Radar Environment (Static Grid) */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      {/* 2. Runway Layer (Physical Strips) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {runways.map((rw) => (
          <div
            key={rw.id}
            className="absolute flex flex-col items-center"
            style={{ left: `${50 + rw.x}%`, top: '50%', transform: 'translate(-50%, -50%)' }}
          >
            {/* The Runway Surface */}
            <div className={cn(
              "w-6 h-48 transition-all duration-700 rounded-sm border-x-2 border-slate-700/20 shadow-lg",
              rw.isOccupied ? "bg-orange-950/30 border-orange-500/40" : "bg-slate-900/80"
            )}>
              {/* Runway Centerline & Numbers */}
              <div className="h-full w-full flex flex-col justify-between py-4 items-center">
                <span className="text-[10px] font-black text-slate-600 rotate-180">36</span>
                <div className="w-[2px] h-full border-r border-dashed border-slate-700/50 my-2" />
                <span className="text-[10px] font-black text-slate-600">18</span>
              </div>
            </div>
            <span className={cn(
              "text-[10px] font-black mt-4 tracking-widest transition-colors",
              rw.isOccupied ? "text-orange-500" : "text-slate-600"
            )}>
              {rw.name}
            </span>
          </div>
        ))}
      </div>

      {/* 3. The Planes (Dynamic Layer) */}
      {planes.map((p) => {
        const isSelected = selectedId === p.id;
        const isEmergency = p.fuel < 20;

        // Calculate Angle based on Status
        const angle = (() => {
          if (p.status === 'taxiing') return 180; // Facing South (Down)
          if (p.status === 'departing') return 0;   // Facing North (Up)

          const target = p.status === 'landing'
            ? runways.find(r => r.id === p.assignedRunwayId)
            : { x: 0, y: 0 };

          const targetX = target?.x ?? 0;
          const targetY = target?.y ?? 0;

          // Calculate the raw angle in degrees
          const radians = Math.atan2(targetY - p.position.y, targetX - p.position.x);
          const degrees = radians * (180 / Math.PI);

          // ADJUSTMENT: 
          // If the plane is flying "butt-first", change +90 to -90.
          // This aligns the "nose" of the SVG icon with the velocity vector.
          return degrees + 45;
        })();
        return (
          <div
            key={p.id}
            onClick={() => onSelect(p.id)}
            className={cn(
              "absolute transition-all duration-1000 ease-linear cursor-pointer group",
              isSelected ? "z-50" : "z-20"
            )}
            style={{
              left: `${50 + p.position.x}%`,
              top: `${50 + p.position.y}%`,
            }}
          >
            {/* Plane Visual Body */}
            <div className="relative -translate-x-1/2 -translate-y-1/2">
              <div
                className="transition-transform duration-1000 ease-linear"
                style={{ transform: `rotate(${angle}deg)` }}
              >
                <PlaneIcon
                  size={24}
                  className={cn(
                    "transition-transform duration-700 ease-in-out",
                    isSelected ? "text-white drop-shadow-[0_0_10px_white]" : "text-emerald-500",
                    isEmergency && "text-red-500 drop-shadow-[0_0_10px_red]"
                  )}
                />
              </div>

              {/* Enhanced Info Tag */}
              <div className={cn(
                "absolute left-8 top-0 min-w-[100px] p-2 rounded-lg border font-mono backdrop-blur-md transition-all shadow-2xl",
                "bg-slate-950/90",
                isSelected ? "border-emerald-500 ring-1 ring-emerald-500/50" : "border-slate-800 opacity-60 group-hover:opacity-100",
                isEmergency && "border-red-600 animate-pulse"
              )}>
                <div className="flex justify-between items-center border-b border-slate-800 pb-1 mb-1">
                  <span className="text-[10px] font-black text-white">{p.callsign}</span>
                  {isEmergency && <AlertCircle size={10} className="text-red-500" />}
                </div>

                <div className="grid grid-cols-2 gap-x-2 text-[8px] uppercase font-bold tracking-tighter">
                  <span className="text-slate-500">Alt</span>
                  <span className="text-slate-500 text-right">Fuel</span>
                  <span className="text-white">FL{Math.floor(p.altitude / 100)}</span>
                  <span className={cn(isEmergency ? "text-red-500" : "text-emerald-400", "text-right")}>
                    {Math.floor(p.fuel)}%
                  </span>
                </div>

                <div className="mt-1.5 pt-1 border-t border-slate-800/50 text-[7px] text-slate-500 flex justify-between">
                  <span>{p.type}</span>
                  <span className="text-emerald-500 italic">{p.status}</span>
                </div>
              </div>

              {/* Selection Indicator Ring */}
              {isSelected && (
                <div className="absolute inset-0 w-16 h-16 -translate-x-1/2 -translate-y-1/2 border-2 border-emerald-500/20 rounded-full animate-ping" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}