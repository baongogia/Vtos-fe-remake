export interface dtoVesselService {
  id: string;
  noticeVesselServiceCD?: string;
  shipKey?: string;
  nationCD?: string;
  tName?: string;
  agency?: string | null;
  eta?: Date | null;
  nLoa?: number | null;
  nGrt?: number | null;
  nDwt?: number | null;
  atwd?: Date | null;
  atwl?: Date | null;
  atcd?: Date | null;
  atcl?: Date | null;
  cjModeName?: string | null;
  cjModeSL?: number | null;
  cjModeCD?: string | null;
}

export interface dtoUpdateVesselService {
  shipKey: string;
  note?: string;
  roiCauRaPhao: boolean;
  fromDate?: Date;
  toDate?: Date;
  noticeVesselServiceId: string;
  updatedBy: string;
}