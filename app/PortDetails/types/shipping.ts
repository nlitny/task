export interface Port {
  id: string;
  name: string;
  country: string;
  flag: string;
  isActive: boolean;
  totalActivities: number;
  lastActivity?: string;
  cargo?: string;
  blCode?: string;
  quantity?: number;
  ldRate?: number;
  term?: string;
  demRate?: number;
  demRateO?: number;
  allowed?: number;
  used?: number;
  deduction?: number;
  balance?: number;
  laycanFrom?: string;
  laycanTo?: string;
  status?: "active" | "inactive" | "completed" | "pending";
  FIcon: string;
}

export interface LayTime {
  id: string;
  portId: string;
  portName: string;
  cargo: string;
  flag: string;
  blCode: string;
  quantity: number;
  ldRate: number;
  term: string;
  demRate: number;
  demRateO: number;
  allowed: number;
  used: number;
  deduction: number;
  balance: number;
  laycanFrom: string;
  laycanTo: string;
  status: "active" | "inactive" | "completed" | "pending";
}

export interface PortActivity {
  id: string;
  portId: string;
  day: string;
  activityType:
    | "Loading"
    | "Unloading"
    | "Waiting"
    | "Berthing"
    | "Unberthing"
    | "Inspection"
    | "Bunkering"
    | "Maintenance";
  fromDateTime: Date | string | null;
  duration: string;
  percentage: 0 | 50 | 100;
  toDateTime: Date | string | null;
  remarks: string;
  deductions: string | number;
  actions: {
    edit: boolean;
    delete: boolean;
    clone?: boolean;
  };
  isHighlighted?: boolean;
  needsAdjustment?: boolean;
  conflictMessage?: string;
  weather?: string;
  isNew?: boolean;
  isCloned?: boolean;
}
export interface ConflictInfo {
  hasConflict: boolean;
  message: string;
  suggestedPosition?: number;
}

export interface ShippingData {
  ports: Port[];
  layTimes: LayTime[];
  portActivities: PortActivity[];
}
