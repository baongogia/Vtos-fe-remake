/* eslint-disable @typescript-eslint/no-explicit-any */
export interface dtoYardJob {
  id?: string;
  cd: number | null;
  shipKey: string | null;
  cntrNo?: string | null;
  cYardJob?: string | null;
  vsl?: string;
  equPre?: string | null;
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
  cArea?: string | null;
  isoSztp?: string | null;
  cFE?: string | null;
  cmdWeight?: number;
  cPOD?: string | null;
  createdAt?: string | Date | null;
  createDate?: Date | null;
  equDriver?: string | null;
  cOldBlock?: string | null;
  cOldBay?: string | null;
  cOldRow?: string | null;
  cOldTier?: string | null;
  cOldArea?: string | null;
  equ?: string | null;
  ctractor?: string | null;
  cntrClass?: string | null;
  cPOL?: string | null;
  cFPOD?: string | null;
  sealNo?: string;
  sealNo1?: string;
  sealNo2?: string;
  remark?: string;
  ordNo?: string | null;
  cJobStatus?: string | null;
  paymentType?: string | null;
  oldVslCode?: string | null;
  oldYear?: string | null;
  oldCallSeq?: string | null;
  cntrDetail?: {
    localSztp?: string;
    isoSztp?: string;
  } | null;
  vesselSchedule?: any;
  errorMessages?: string[];
  isError?: boolean;
  isSaved?: boolean;
  new?: string;
}

export interface FormValues {
  cntrNo?: string;
  cYardJob?: string;
}

export interface YardEditFormValues {
  cBlock?: string;
  cBay?: string;
  cRow?: string;
  cTier?: string;
  cArea?: string;
  ctractor?: string;
  equPre?: string;
}

export interface OriginalLocation {
  cBlock?: string | null;
  cBay?: string | null;
  cRow?: string | null;
  cTier?: string | null;
}
