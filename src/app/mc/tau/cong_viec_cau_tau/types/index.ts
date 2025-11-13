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
  errorMessages?: string[];
  isError?: boolean;
  isSaved?: boolean;
}

export interface FormValues {
  shipKey?: string;
  cntrNo?: string;
}
