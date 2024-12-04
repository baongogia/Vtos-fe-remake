export interface dtoVesselSchedule {
  id?: string | null;
  shipCD?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
}

export interface dtoClassMode {
  id?: string | null;
  className?: string | null;
}

export interface dtoAllJobType {
  id?: string | null;
  nameYard?: string | null;
}

export interface dtoDeliMode {
  id?: string | null;
  cjModeName?: string | null;
}

export interface dtoDeliMethod {
  id?: string | null;
  dMethodName?: string | null;
}

export interface dtoYardOperation {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  shipKey?: string | null;
  cntrNo?: string | null;
  oprCD?: string | null;
  isoSZTP?: string | null;
  cFE?: string | null;
  fdate?: string | null;
  equ?: string | null;
  equPre?: string | null;
  ctractor?: string | null;
  ordNo?: string | null;
  cPOL?: string | null;
  cPOD?: string | null;
  cFPOD?: string | null;
  paymentType?: string | null;
  billChk?: boolean | null;
  payerType?: string | null;
  payer?: string | null;
  cJobStatus?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  cArea?: string | null;
  equDriver?: string | null;
  vesselSchedule?: dtoVesselSchedule;
  classMode?: dtoClassMode;
  allJobType?: dtoAllJobType;
  deliveryMode?: dtoDeliMode;
  deliveryMethod?: dtoDeliMethod;
}
