export interface dtoInternalNote {
  id?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  cntrNo?: string | null;
  cXBay?: string | null;
  cXRow?: string | null;
  cXTier?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  oprCD?: string | null;
  localSztp?: string | null;
  isoSztp?: string | null;
  status?: string | null;
  portCD?: string | null;
  pod?: string | null;
  fpol?: string | null;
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
  vessel?: VesselDetails | null;
  cargoType?: CargoTypeDetails;
  classMode?: ClassModeDetails;
  stateMode?: StateModeDetails;
  specialWarnCHK?: string | null;
}

interface VesselDetails {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  shipName?: string;
}

interface CargoTypeDetails {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  description?: string;
}

interface ClassModeDetails {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  className?: string;
}

interface StateModeDetails {
  id?: string;
  createdAt?: string;
  updatedAt?: string;
  stateName?: string;
}
