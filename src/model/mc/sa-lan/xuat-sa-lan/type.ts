export interface BargeExportItemRaw {
  id: number;
  eirNo: string;
  shipCD: string;
  bargeCD: string;
  bargeYear: string;
  bargeCallSeq: string;
  cntrNo: string;
  cntrClass: number;
  oprCD: string;
  localSztp: string;
  isoSztp: string;
  status: string;
  imVoy?: string;
  exVoy?: string;
  berthDate?: string; // giữ string (ISO) nếu chưa parse
  cmdWeight?: string;
  bookingNo?: string;
  portCD?: string;
  fpod?: string;
  pod?: string;
  cargoType?: string;
  shipperName?: string;
  cusCD?: string;
  temperature?: string;
  vent?: string;
  ventUnit?: string;
  cjModeCD?: string;
  dMethodCD?: string;
  class?: string;
  unno?: string;
  oogTop?: string;
  oogLeft?: string;
  oogRight?: string;
  oogBack?: string;
  oogFront?: string;
  note?: string;
}

export interface BargeExportPayloadRaw {
  payload: BargeExportItemRaw[];
}
