export interface dtoGate {
  id: string;
  eirNo: string;
  cntrNo: string;
  cGateJob: string;
  shipCD: string;
  yardPos: string;
  truckNo: string;
  cntrClass: string;
  isoSztp: string;
  fe: string;
  gateInName: string;
  GTT: string;
  yardArea: string;
}

export interface FormValues {
  eirNo?: string;
  cntrNo?: string;
  cGateJob?: string;
}
