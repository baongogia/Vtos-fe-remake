export interface dtoVesselService {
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
}
