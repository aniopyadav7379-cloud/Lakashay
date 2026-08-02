export interface Flight {
  id: string; airline: string; code: string; origin: string; dest: string;
  schedDep: string; actDep: string; schedArr: string; actArr: string;
  aircraft: string; reg: string; cap: number; boarded: number; status: string;
  delayMin: number; delayReason: string | null; terminal: string; gate: string;
  loadFactor: number; timeOfDay: string; day: string; season: string;
  category: string; delayCat: string;
}

export interface Passenger {
  pnr: string; name: string; nationality: string; gender: string; seat: string;
  tier: string; flightId: string; checkin: string; boardCall: string; gate: string;
  class: string; age: number; segment: string; freqFlyer: boolean; vip: boolean;
}

export interface Bag {
  id: string; pnr: string; flightId: string; weight: number; stage: string;
  location: string; checkin: string; status: string; damaged: boolean;
  area: string; delivery: string; flagged: boolean;
}

export interface Screening {
  id: string; pnr: string; lane: number; arrival: string; cleared: string;
  result: string; flagged: boolean; flightId: string; checkpoint: string;
  processSec: number; denied: boolean; alarmed: boolean; shift: string;
}

export interface GateEvent {
  id: string; flightId: string; gate: string; terminal: string; type: string;
  time: string; staffId: string; durationMin: number; category: string; delayed: boolean;
}

export interface Staff {
  id: string; name: string; dept: string; role: string; date: string;
  start: string; end: string; terminal: string; location: string;
  hours: number; onLeave: boolean; lang: string;
}

export interface Retail {
  id: string; store: string; flightId: string; time: string; product: string;
  qty: number; price: number; payment: string; terminal: string; area: string; loyalty: boolean;
}

export interface Maintenance {
  id: string; aircraft: string; flightId: string; type: string; reported: string;
  completed: string; priority: number; issue: string; component: string;
  severity: number; engineer: string; grounded: boolean; aog: boolean;
}
