export interface ShipInfo {
  id: number;
  bay: number;
  tier: number;
  khoang: number;
}

export interface BayData {
  id?: number;
  uniqueKey?: string;
  bayAmount: string;
  maxHoldTier: number;
  hatchAmount: number;
}


