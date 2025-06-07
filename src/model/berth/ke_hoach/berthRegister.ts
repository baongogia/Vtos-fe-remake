export interface dtoBerthRegister {
  unitKey?: string | null;
  id?: string | null;
  shipCD: string | null;
  shipName?: string | null;
  shipYear: string | null;
  shipVoy: string | null;
  oprCD: string | null;
  callNo: string | null;
  berthNo: string | null;
  bittCD: string | null;
  alongside: string | null;
  fromPos: string | null;
  laneCD: string | null;
  outLane: string | null;
  imVoy: string | null;
  exVoy: string | null;
  eta: string | null;
  etb: string | null; // ISO 8601 date string or null
  etw: string | null;
  etd: string | null;
  terminalCD: string | null;
  remark?: string | null;
}
