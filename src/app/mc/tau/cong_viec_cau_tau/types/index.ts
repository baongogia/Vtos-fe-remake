/* eslint-disable @typescript-eslint/no-explicit-any */
export interface dtoCraneJob {
  id?: string;
  job?: string;
  shipVoy?: string;
  cntrNo?: string;
  jobTypeRF?: string;
  cBlock?: string;
  cBay?: string;
  cRow?: string;
  cTier?: string;
  cArea?: string;
  isoSztp?: string;
  status?: string;
  cmdWeight?: number;
  poDischarge?: string;
  jobStatus?: string;
  cMaLoaiPT1?: string;
  cntrSeq?: string;
  equSeq?: string;
  vBayRowTier?: string;
  vlsPos?: string;
  workerCD?: string;
  sealNo?: string;
  sealNo1?: string;
  sealNo2?: string;
  poLoading?: string;
  fpoDischarge?: string;
  billChk?: string;
  remark?: string;
  cMaLoaiPT2?: string;
  errorMessages?: string[];
  isError?: boolean;
  isSaved?: boolean;
}

export interface FormValues {
  shipKey?: string;
  cntrNo?: string;
}

export interface FormValuesAdjust {
  cMaLoaiPT2: string;
  sealNo: string;
  isChangeAll?: boolean;
  sealNo1: string;
  sealNo2: string;
  remark: string;
  id?: string;
  quayId?: string;
  shipKey?: string;
}

export interface FormValuesChange {
  cMaLoaiPT1: string;
  cMaLoaiPT1New: string;
  id?: string;
}
