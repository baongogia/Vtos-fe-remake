export interface dtoBlockTopBayPlan {
  uniqueKey: string;
  slotPosition: string;
  fe: string;
  hcChk: string;
  tp: string;
  ptnrCode: string;
  pod: string;
  fpod: string;
  fdest: string;
  pol: string;
  cargoType: string;
  wgtGrp: string;
  delv: string;
  fireCode: string;
  transType: string;
  equNo: string;
  equSeq: string;
  blNo: string;
  sz: string;
  qty: number;
  stackQty: number;
  planQty: number;
  remainQty: number;
  availableQty: number;
}

export interface dtoContainerAssign {
  cntrNo: string;
  fpod: string;
  isoSztp: string;
  localSztp: string;
  oprCD: string;
  pol: string;
  pod: string;
  status: string;
  vPos: string;
  viTriBai: string;
}
