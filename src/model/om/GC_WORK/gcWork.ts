export interface dtoGCWork {
  id?: bigint;
  code?: number;
  shipKey?: string;
  cntrClass?: string;
  cntrNo?: string | null;
  shipCD?: string | null;
  shipYear?: number | null;
  shipVoy?: string | null;
  status?: string | null;
  poLoading?: string | null;
  poDischarge?: string | null;
  fpoDischarge?: string | null;
  isoSztp?: string | null;
  oprCode?: string | null;
  temperature?: string | null;
  nTLCnt?: number | null;
  jobTypeRF?: string | null;
  fDate?: Date | null;
  cVBay?: string | null;
  cVRow?: string | null;
  cVTier?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  bayIDX?: string | null;
  rowIDX?: string | null;
  cArea?: string | null;
  cntrSeg?: number | null;
  hatchSeg?: string | null;
  equCode?: string | null;
  equSeg?: string | null;
  profStatus?: string | null;
  cargoType?: string | null;
  sealNo?: string | null;
  sealNo1?: string | null;
  sealNo2?: string | null;
  bargeCode?: string | null;
  bargeYear?: string | null;
  bargeCallSEQ?: string | null;
  oogTOP?: number | null;
  oogLEFT?: number | null;
  oogRIGHT?: number | null;
  oogBACK?: number | null;
  oogFRONT?: number | null;
  oldVSLCode?: string | null;
  oldYear?: string | null;
  oldCallSEQ?: string | null;
  lock?: boolean | null;
  cjModeCD?: string | null;
  cjModeOutCD?: string | null;
  note?: string | null;
  masterRowguCode?: string | null;
  class?: string | null;
  unno?: string | null;
  tractor?: string | null;
  wgtGRP?: string | null;
  hInsCD?: string | null;
  vgm?: number | null;
  hatchAmount?: number | null;
  dMethodCD: string;
  dMethodOutCD?: string | null;
  isLocal?: string | null;
  createdBy: string;
  updatedBy?: string | null;
  inUseCount?: number;
}

export interface addGCWork {
  shipKey: string;
  cntrClass: string;
  shipCD?: string;
  shipYear?: string;
  shipVoy?: string;
  poDischarge?: string;
  cBay?: string;
  cRow?: string;
  cTier?: string;
  profStatus?: string;
  jobTypeRF?: string;
  iCnt45?:boolean
  iCntDg?:boolean,
  iCntHc?:boolean,
  iCntRf?:boolean,
  weight?:number,
  class?:string,
  unno?:string,
}
