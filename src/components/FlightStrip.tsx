import type { Plane } from "../types/atc";

export const FlightStrip = ({ plane }: { plane: Plane }) => {
  const isEmergency = plane.fuel < 20;

  return (
    <div className={
      `p-3 mb-2 rounded border-l-4 transition-all duration-300",
      "bg-slate-900 border-slate-700",
  
      ${isEmergency && "border-red-600 bg-red-950/20 animate-pulse"}`
}>
      <div className="flex justify-between items-start">
        <span className="font-bold text-lg tracking-tighter">{plane.callsign}</span>
        <span className={`
          "text-xs px-2 py-0.5 rounded",
          ${isEmergency ? "bg-red-600 text-white" : "bg-slate-700 text-slate-300"}
        `}>
          {Math.floor(plane.fuel)}% FUEL
        </span>
      </div>
      
      {/* Alert Text */}
      {isEmergency && (
        <p className="text-[10px] text-red-400 font-bold mt-1 uppercase">
          ⚠️ Low Fuel - Priority Landing Required
        </p>
      )}
    </div>
  );
};