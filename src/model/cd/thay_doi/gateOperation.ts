export interface dtoClassMode {
  id?: string | null;
  classCode?: string | null;
  className?: string | null;
}

export interface dtoAllJobType {
  id?: string | null;
  code?: string | null;
  nameGate?: string | null;
  nameYard?: string | null;
  nameQuay?: string | null;
}

export interface dtoMethodMode {
  id?: string | null;
  mapaCode?: string | null;
  mapaName?: string | null;
  isImport?: boolean;
  isExport?: boolean;
}

export interface dtoGateOperation {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  shipKey?: string | null;
  cntrNo?: string | null;
  eirNo?: string | null;
  oprCD?: string | null;
  status?: string | null;
  sealNo?: string | null;
  sealNo1?: string | null;
  sealNo2?: string | null;
  isoSztp?: string | null;
  dgCD?: string | null;
  cmdWeight?: string | null;
  gateInName?: string | null;
  gateOutName?: string | null;
  timeIn?: string | null;
  timeOut?: string | null;
  isTruckBarge?: string | null;
  truckNo?: string | null;
  note?: string | null;
  chkClear?: boolean | null;
  terminalCD?: string | null;
  transist?: string | null;
  trailersNumber?: string | null;
  vent?: string | null;
  ventUnit?: string | null;
  classMode?: dtoClassMode;
  allJobType?: dtoAllJobType;
  methodMode?: dtoGateOperation;
}
