interface Vessel {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  shipCD?: string | null;
  shipName?: string | null;
}

interface VesselSchedule {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  shipKey?: string | null;
  shipCD?: string | null;
  shipYear?: number | null;
  shipVoy?: string | null;
  shipArrStatus?: number | null;
  oprCD?: string | null;
  imVoy?: string | null;
  exVoy?: string | null;
  vessel?: Vessel | null;
}

interface CntrDetailMaster {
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
  vesselSchedule?: VesselSchedule | null;
}

interface CntrRfDTL {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  shipKey?: string | null;
  cntrClass?: string | null;
  cntrNo?: string | null;
  seq?: number | null;
  checkDate?: string | null;
  temperature?: string | null;
  note?: string | null;
  engineStatus?: string | null;
  cableStatus?: string | null;
  dailyCheckHour?: string | null;
  measuredVent?: number | null;
  ventUnit?: string | null;
}

interface ClassMode {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  classCode?: string | null;
  className?: string | null;
}

export interface dtoReeferMonitorDetail {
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
  haiMuoi?: string | null;
  bonMuoi?: string | null;
  shipNameVoy?: string | null;
  soGioThucTe?: string | null;
  soGioCamDaTinhTien?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  cArea?: string | null;
  cvBay?: string | null;
  cvRow?: string | null;
  cvTier?: string | null;
  temperature?: string | null;
  dateIn?: string | null;
  dateOut?: string | null;
  datePlugIn?: string | null;
  datePlugOut?: string | null;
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
  billChk?: string | null;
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
  cntrDetailMaster?: CntrDetailMaster | null;
  cntrRfDTL?: CntrRfDTL | null;
  classMode?: ClassMode | null;
}
