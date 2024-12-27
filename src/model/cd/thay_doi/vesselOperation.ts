export interface dtoClassMode {
  id?: string | null;
  className?: string | null;
}

export interface dtoAllJobType {
  id?: string | null;
  nameQuay?: string | null;
}

export interface dtoWGroup {
  id?: string | null;
  wGroupName?: string | null;
}

export interface dtoDeliMode {
  id?: string | null;
  cjModeName?: string | null;
}

export interface dtoDeliModeOut {
  id?: string | null;
  cjModeName?: string | null;
}

export interface dtoDeliMethod {
  id?: string | null;
  dMethodName?: string | null;
}

export interface dtoDeliMethodOut {
  id?: string | null;
  dMethodName?: string | null;
}

export interface dtoCargoType {
  id?: string | null;
  description?: string | null;
}

export interface dtoVesselOperation {
  id?: string | null;
  shipKey?: string | null;
  cntrNo?: string | null;
  oprCD?: string | null;
  isoSztp?: string | null;
  status?: string | null;
  isLocal?: string | null;
  startDate?: string | null;
  fdate?: string | null;
  cMaLoaiPT1?: string | null;
  cMaLoaiPT2?: string | null;
  rs?: string | null;
  remark?: string | null;
  sealNo?: string | null;
  sealNo1?: string | null;
  sealNo2?: string | null;
  cVBay?: string | null;
  cVRow?: string | null;
  cVTier?: string | null;
  jobStatus?: string | null;
  poLoading?: string | null;
  poDischarge?: string | null;
  fpoDischarge?: string | null;
  updatedBy?: string | null;
  workerCD?: string | null;
  classMode?: dtoClassMode;
  allJobType?: dtoAllJobType;
  wGroup?: dtoWGroup;
  deliveryMode?: dtoDeliMode;
  deliveryModeOut?: dtoDeliModeOut;
  deliveryMethod?: dtoDeliMethod;
  deliveryMethodOut?: dtoDeliMethodOut;
  cargoType?: dtoCargoType;

  //Phần update fk
  groupCD?: string | null;
  cargoTypeCD?: string | null;
  cjModeCD?: string | null;
  cjModeOutCD?: string | null;
  dMethodCD?: string | null;
  dMethodOutCD?: string | null;
  myUser?: string | null;
}
