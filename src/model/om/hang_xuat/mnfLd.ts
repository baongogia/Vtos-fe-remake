export interface classMode {
  classCode: number;
  className: string;
}

export interface UpdateListContExportTab1Payload {
  shipCD: string;
  shipYear: number;
  shipVoy: string;
  data: dtoMnfLd[];
}

export interface UpdateListReservePayload {
  reservedId: number;
}

export interface dtoMnfLd {
  unitKey?: string;
  pol?: string | null;
  id?: string | null;
  code?: number;
  quantity: number;
  shipKey?: string | null;
  shipCD?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  cntrClass: string;
  cntrNo: string;
  isIE?: string | null;
  cCangXD?: string | null;
  pod?: string | null;
  fpod?: string | null;
  blNo?: string | null;
  cusCD?: string | null;
  cWeight?: string | null;
  cmdWeight?: string | null;
  cmdCD?: string | null;
  status?: string | null;
  oprCD?: string | null;
  sealNo?: string | null;
  sealNo2?: string | null;
  dMethodCD: string;
  localSztp?: string | null;
  isoSztp?: string | null;
  cjModeCD: string;
  cargoTypeCD: string;
  isLocal: string;
  dgCD?: string | null;
  unno?: string | null;
  class?: string | null;
  temperature?: string | null;
  bargeCD?: string | null;
  bargeYear?: string | null;
  bargeCallSeq?: string | null;
  oogTop?: string | null;
  oogLeft?: string | null;
  oogRight?: string | null;
  oogBack?: string | null;
  oogFront?: string | null;
  sealNo1?: string | null;
  note?: string | null;
  term?: string | null;
  sttMnf?: string | null;
  terminalCD: string;
  transistCD: string;
  vent?: string | null;
  ventUnit?: string | null;
  hInsCD: string;
  vgm?: boolean | null;
  wgtGrp?: string | null;
  bookNo?: string | null;
  isShipside?: boolean | null;
  staffCD?: string | null;
  hasCompared?: boolean | null;
  isNhapTau?: string | null;
  soHopDong?: string | null;
  classMode?: classMode | null;
}

export interface ContainerExportPayload {
  shipKey: string;
  shipCD: string;
  shipYear: string;
  shipVoy: string;
  data: dtoMnfLd[];
}
