interface cntrDetail {
  id?: string | null;
  code?: string | null;
  shipKey?: string | null;
  cntrClassCD?: string | null;
  cArea?: string | null;
  status?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  contCondition?: string | null;
  createdBy?: string | null;
}

export interface dtoChangeContInEir {
  id?: string | null;
  oprCD?: string;
  bookingNo?: string | null;
  localSztp?: string | null;
  isoSztp?: string | null;
  cjModeCD?: string | null;
  sealNo?: string | null;
  eirStatus?: string | null;
  expDate?: string | null;
  note?: string | null;
  eirCode?: number | null;
  cntrDetail?: cntrDetail;
}
