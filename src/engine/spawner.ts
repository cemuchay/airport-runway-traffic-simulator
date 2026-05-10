import type { Plane, } from '../types/atc';

const CALLSIGNS = ['DAN', 'ARA', 'NGN', 'NAP', 'AXA', 'PEA'];

export const generatePlane = (): Plane => {
  const id = Math.random().toString(36).substring(2, 9);
  const prefix = CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
  const flightNumber = Math.floor(100 + Math.random() * 899);
  
  // Random entry point on a circle around the airport (radius 40-45)
  const angle = Math.random() * Math.PI * 2;
  const radius = 45;

  return {
    id,
    callsign: `${prefix}-${flightNumber}`,
    type: Math.random() > 0.5 ? 'arrival' : 'departure',
    fuel: 70 + Math.random() * 30, // Starts between 70-100%
    passengers: Math.floor(50 + Math.random() * 150),
    altitude: 30000,
    speed: 450,
    status: 'approaching',
    position: {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    },
  };
};