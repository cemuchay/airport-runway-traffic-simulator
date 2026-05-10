export type FlightStatus =
   | "approaching"
   | "holding"
   | "landing"
   | "taxiing"
   | "departing"
   | "emergency"
   | "done";

export interface Plane {
   id: string;
   callsign: string;
   type: "arrival" | "departure";
   fuel: number; // 0 to 100
   passengers: number;
   altitude: number; // In feet
   speed: number; // In knots
   status: FlightStatus;
   // Position is relative to airport center (0,0)
   position: {
      x: number;
      y: number;
   };
   assignedRunwayId?: string;
}

export interface Runway {
   id: string;
   name: string;
   isOccupied: boolean;
   cooldown: number;
   assignedPlaneId?: string;
   x: number;
   y: number;
}
