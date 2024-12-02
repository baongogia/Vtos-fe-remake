export interface dtoRfOnOffCommand {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  code?: number | null;
  shipKey?: string | null;
  cntrClass?: string | null;
  cntrNo?: string | null;
  seq?: number | null;
  chuongCam?: string | null;
  chuongRut?: string | null;
  shipCode?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  fDate?: string | null;
  jobTypeRF?: string | null;
  status?: string | null;
  isoSZTP?: string | null;
  oprCode?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  cArea?: string | null;
  cvBay?: string | null;
  cvRow?: string | null;
  cvTier?: string | null;
  temperature?: string | null;
  dateIn?: Date | null;
  dateOut?: Date | null;
  datePlugIn?: Date | null;
  datePlugOut?: Date | null;
  inTemp?: string | null;
  outTemp?: string | null;
  note?: string | null;
  localSZPT?: string | null;
  uPrice?: string | null;
  amount?: string | null;
  vat?: string | null;
  tAmount?: string | null;
  draftInvNo?: string | null;
  time?: string | null;
  temperature02?: string | null;
  temperature03?: string | null;
  expPluginDate?: string | null;
  paymentType?: string | null;
  paymentChk?: boolean | null;
  cntrDetailCD?: number | null;
  billChk?: boolean | null;
  vent?: string | null;
  ventUnit?: string | null;
  engineStatusPlugIn?: string | null;
  cableStatusPlugIn?: string | null;
  notePlugIn?: string | null;
  engineStatusPlugOut?: string | null;
  cableStatusPlugOut?: string | null;
  notePlugOut?: string | null;
  refNo?: string | null;
  orderDate?: string | null;
  ventReality?: string | null;
  ventUnitReality?: string | null;
  invNo?: string | null;
  cntrDetail?: ContainerDetail | null;
}

interface ContainerDetail {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  code?: number | null;
  status?: string | null;
  isoSZTP?: string | null;
  terminalCD?: string | null;
  shipKey?: string | null;
  cargoTypeCD?: string | null;
  cusCD?: string | null;
  cntrClassCD?: string | null;
}

export interface UpdateRefeerOnOff {
  cargoType?: string | null;
  isoSZTP?: string | null;
  expPluginDate?: string | null; // Date in ISO format
  cntrNo?: string | null;
  localSZPT?: string | null;
  oprCode?: string | null;
  cCam?: boolean | null;
  cRut?: boolean | null;
  inTemp?: string | null;
  outTemp?: string | null;
  datePlugIn?: string | null; // Date in ISO format
  datePlugOut?: string | null; // Date in ISO format
  dateOut?: string | null; // Date in ISO format
  fDate?: string | null; // Date in ISO format
  chuongCam?: string | null;
  chuongRut?: string | null;
  note?: string | null;
  vent?: number | null;
  ventUnit?: string | null;
  cntrDetailCD?: string | null; // Assuming this is a string; modify if needed
}
