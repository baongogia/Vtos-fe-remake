export interface dtoVermassInfoCommand {
  id?: string;
  staffCD?: string;
  updatedAt?: Date;
  masterRowguid: string;
  cntrNo?: string;
  shipKey?: string;
  cntrClass?: string;
  country?: string;
  city?: string;
  cmdWeight?: number;
  refNo?: string;
  companyName: string;
  address?: string;
  workerName: string;
  weighMethod?: string;
  weighDate?: Date;
  remark?: string;
}

export interface dtoVGMInforUpdate {
  vermassInfoId?: number | null;
  cntrDetailId?: number | null;
  pod?: string | null;
  status?: string | null;
  localSztp?: string | null;
  isoSztp?: string | null;
  sealNo?: string | null;
  sealNo1?: string | null;
  tauNamChuyen?: string | null;
  imExVoy?: string | null;
  etb?: Date | null;
  etd?: Date | null;
  atw?: Date | null;
  atc?: Date | null;
  cmdWeight?: number | null;
  vgm?: boolean | null;
  refNo?: string | null;
  staffCD?: string | null;
  weighMethod?: string | null;
  companyName?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  weighDate?: Date | null;
  remark?: string | null;
}
