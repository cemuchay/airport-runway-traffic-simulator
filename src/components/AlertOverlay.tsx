import { useATCStore } from "../store/useATCStore";
import { AlertTriangle } from "lucide-react";

export default function AlertOverlay() {
  const alerts = useATCStore((state) => state.alerts);

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {alerts.map((msg, i) => (
        <div 
          key={i} 
          className="bg-red-600 text-white px-4 py-2 rounded shadow-lg flex items-center gap-3 animate-in slide-in-from-right-full"
        >
          <AlertTriangle size={18} className="animate-pulse" />
          <span className="text-xs font-black uppercase tracking-tighter">{msg}</span>
        </div>
      ))}
    </div>
  );
}