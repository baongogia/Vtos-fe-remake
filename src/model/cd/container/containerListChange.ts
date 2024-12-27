export interface dtoContainerListChange {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  code?: string | null;
  cntrNo?: string | null;
  status?: string | null;
  blNo?: string | null;
  sealNo?: string | null;
  sealNo1?: string | null;
  sealNo2?: string | null;
  portCD?: string | null;
  oprCD?: string | null;
  cmdCD?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  cArea?: string | null;
  note?: string | null;
  pod?: string | null;
  fPod?: string | null;
  cXBay?: string | null;
  cXRow?: string | null;
  cXTier?: string | null;
  shipKey?: string | null;
  shipCD?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  localSztp?: string | null;
  isoSztp?: string | null;
  temperature?: string | null;
  dgCD?: string | null;
  cWeight?: string | null;
  cmdWeight?: string | null;
  eirNo?: string | null;
  bookingNo?: string | null;
  cTLHQ?: string | null;
  oogTop?: string | null;
  oogLeft?: string | null;
  oogRight?: string | null;
  oogBack?: string | null;
  oogFront?: string | null;
  vgm?: boolean | null;
  dateIn?: string | null;
  dateOut?: string | null;
  stateMode?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    stateName?: string | null;
  } | null;
  hangngoaiMode?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    hangngoaiCode?: string | null;
    hangngoaiName?: string | null;
  } | null;
  classMode?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    className?: string | null;
  } | null;
  cargoType?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    description?: string | null;
  } | null;
  dMethod?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    dMethodName?: string | null;
  } | null;
  dMethodOut?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    dMethodName?: string | null;
  } | null;
  dMode?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    cjModeName?: string | null;
  } | null;
  dModeOut?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    cjModeName?: string | null;
  } | null;
  customer?: {
    id?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    cusCD?: string | null;
    cusName?: string | null;
  } | null;
}
export interface dtoUpdateContainerListChange {
  status?: string | null;
  blNo?: string | null;
  sealNo?: string | null;
  sealNo1?: string | null;
  sealNo2?: string | null;
  portCD?: string | null;
  oprCD?: string | null;
  cmdCD?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  bayIdx?: string | null;
  rowIdx?: string | null;
  cArea?: string | null;
  note?: string | null;
  imVoy?: string | null;
  exVoy?: string | null;
  pod?: string | null;
  fPod?: string | null;
  cXBay?: string | null;
  cXRow?: string | null;
  cXTier?: string | null;
  shipCD?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  localSztp?: string | null;
  isoSztp?: string | null;
  temperature?: string | null;
  dgCD?: string | null;
  cWeight?: string | null;
  cmdWeight?: string | null;
  eirNo?: string | null;
  bTLHQHN?: string | null;
  bookingNo?: string | null;
  oogTop?: string | null;
  oogLeft?: string | null;
  oogRight?: string | null;
  oogBack?: string | null;
  oogFront?: string | null;
  vgm?: boolean | null;
  dateIn?: string | null;
  dateOut?: string | null;
  shipKey?: string | null;
  cargoTypeCD?: string | null; // "cargoType.description":
  dMethodCD?: string | null; //"dMethod.dMethodName":
  dMethodOutCD?: string | null; //  "dMethodOut.dMethodName"
  cjModeCD?: string | null; //"dMode.cjModeName":
  cjModeOutCD?: string | null; //"dModeOut.cjModeName":
  cusCD?: string | null;
  cntrClassCD?: string | null; // "classMode.className"
  transistCD?: string | null;
  isLocal?: string | null; //"hangngoaiMode.hangngoaiName":
  cmStatus?: string | null; //"stateMode.stateName"
}
