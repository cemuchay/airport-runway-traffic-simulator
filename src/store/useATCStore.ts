import { create } from "zustand";
import {
   RUNWAY_COOLDOWN,
   SPAWN_INTERVAL,
   TAKEOFF_TIME,
} from "../constants/game";
import { generatePlane } from "../engine/spawner";
import type { Plane, Runway } from "../types/atc";

interface ATCState {
   planes: Plane[];
   runways: Runway[];
   score: number;
   gameTime: number;
   isGameOver: boolean;
   isPaused: boolean;
   alerts: string[];
   // Actions
   tick: () => void;
   togglePause: () => void;
   resetGame: () => void;
   assignRunway: (planeId: string, runwayId: string) => void;
}

// Helper: Distance calculation for collisions and landing
const getDistance = (x1: number, y1: number, x2: number, y2: number) =>
   Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));

const checkCollisions = (planes: Plane[]): boolean => {
   const airborne = planes.filter((p) =>
      ["approaching", "holding"].includes(p.status)
   );
   for (let i = 0; i < airborne.length; i++) {
      for (let j = i + 1; j < airborne.length; j++) {
         if (
            getDistance(
               airborne[i].position.x,
               airborne[i].position.y,
               airborne[j].position.x,
               airborne[j].position.y
            ) < 3.5
         )
            return true;
      }
   }
   return false;
};

export const useATCStore = create<ATCState>((set) => ({
   planes: [],
   // Parallel runways: 18R is slightly left (-6), 18L is slightly right (+6)
   runways: [
      {
         id: "rw-18r",
         name: "18R",
         x: -15,
         y: 0,
         isOccupied: false,
         cooldown: 0,
      },
      {
         id: "rw-18l",
         name: "18L",
         x: 15,
         y: 0,
         isOccupied: false,
         cooldown: 0,
      },
   ],
   score: 1000,
   gameTime: 0,
   isGameOver: false,
   isPaused: false,
   alerts: [],

   togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

   resetGame: () =>
      set({
         planes: [],
         score: 1000,
         gameTime: 0,
         isGameOver: false,
         isPaused: false,
         alerts: [],
      }),

   tick: () =>
      set((state) => {
         if (state.isGameOver || state.isPaused) return state;

         const nextTime = state.gameTime + 1;
         let nextScore = state.score;
         const currentAlerts: string[] = [];

         let updatedPlanes = state.planes.map((p) => {
            let { x, y } = p.position;
            let { status, fuel } = p;

            // 1. Fuel Logic
            const fuelBurn = status === "holding" ? 0.25 : 0.12;
            fuel = Math.max(0, fuel - fuelBurn);
            if (fuel < 15 && fuel > 0) nextScore -= 1;

            // 2. Movement Logic
            if (status === "approaching") {
               // Points towards airport center (0,0) generally
               const dist = getDistance(x, y, 0, 0);
               if (dist > 3.0) {
                  x -= (x / dist) * 0.4;
                  y -= (y / dist) * 0.4;
               } else {
                  status = "holding";
               }
            } else if (status === "landing" && p.assignedRunwayId) {
               // Find assigned runway coordinates
               const rw = state.runways.find(
                  (r) => r.id === p.assignedRunwayId
               );
               if (rw) {
                  const distToRW = getDistance(x, y, rw.x, rw.y);
                  if (distToRW > 0.1) {
                     // Smooth glide to runway threshold
                     x += (rw.x - x) * 0.4;
                     y += (rw.y - y) * 0.4;
                  } else {
                     status = "taxiing";
                     nextScore += 200;
                  }
               }
            } else if (status === "departing") {
               // Fixed departure heading (South-East)
               x += 0.5;
               y += 0.8;
               if (Math.abs(x) > 60 || Math.abs(y) > 60) status = "done";
            } else if (status === "taxiing") {
               // Move "South" (increasing Y) to simulate exiting toward a terminal
               // You can also alternate based on the runway if desired
               y += 0.2;

               // Slowly fade out/remove plane after it has taxied far enough
               if (y > 20) {
                  status = "done";
               }
            }

            return { ...p, position: { x, y }, status, fuel };
         });

         // 3. Game State Checks
         const collision = checkCollisions(updatedPlanes);
         const crashed = updatedPlanes.some((p) => p.fuel <= 0);
         const gameOver = collision || crashed;

         // 4. Runway Cooldowns
         const updatedRunways = state.runways.map((r) => ({
            ...r,
            cooldown: Math.max(0, r.cooldown - 1),
            isOccupied: r.cooldown > 0,
         }));

         // 5. Spawner & Cleanup
         if (nextTime % SPAWN_INTERVAL === 0 && updatedPlanes.length < 8) {
            updatedPlanes.push(generatePlane());
         }

         updatedPlanes = updatedPlanes.filter(
            (p) =>
               p.status !== "done" &&
               !(p.status === "taxiing" && Math.random() > 0.9)
         );

         return {
            gameTime: nextTime,
            planes: updatedPlanes,
            runways: updatedRunways,
            score: gameOver ? Math.max(0, nextScore - 1000) : nextScore,
            isGameOver: gameOver,
            alerts:
               currentAlerts.length > 0
                  ? currentAlerts
                  : state.alerts.slice(-2),
         };
      }),

   assignRunway: (planeId, runwayId) =>
      set((state) => {
         const plane = state.planes.find((p) => p.id === planeId);
         const runway = state.runways.find((r) => r.id === runwayId);

         if (!plane || !runway || runway.isOccupied) return state;

         const isArrival = plane.type === "arrival";

         return {
            runways: state.runways.map((r) =>
               r.id === runwayId
                  ? {
                       ...r,
                       isOccupied: true,
                       cooldown: isArrival ? RUNWAY_COOLDOWN : TAKEOFF_TIME,
                    }
                  : r
            ),
            planes: state.planes.map((p) =>
               p.id === planeId
                  ? {
                       ...p,
                       status: isArrival ? "landing" : "departing",
                       assignedRunwayId: runwayId,
                    }
                  : p
            ),
            score: state.score + 50,
         };
      }),
}));
