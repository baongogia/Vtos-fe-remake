export interface dtoVessel {
  id?: string | null;
  shipName?: string | null;
}

export interface dtoCargoType {
  id?: string | null;
  description?: string | null;
}

export interface dtoClassMode {
  id?: string | null;
  className?: string | null;
}

export interface dtoStateMode {
  id?: string | null;
  stateName?: string | null;
}

export interface dtoManageEmpty {
  id?: string | null;
  cntrNo?: string | null;
  cXBay?: string | null;
  cXRow?: string | null;
  cXTier?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  oprCD?: string | null;
  localSZPT?: string | null;
  isoSZTP?: string | null;
  status?: string | null;
  portCD?: string | null;
  pod?: string | null;
  fPod?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  cArea?: string | null;
  dateIn?: string | null;
  dateOut?: string | null;
  contCondition?: string | null;
  bookingNo?: string | null;
  blNo?: string | null;
  note?: string | null;
  code?: string | null;
  sealNo?: string | null;
  specialWarnMsg?: string | null;
  vessel?: dtoVessel;
  cargoType?: dtoCargoType;
  classMode?: dtoClassMode;
  stateMode?: dtoStateMode;
}
