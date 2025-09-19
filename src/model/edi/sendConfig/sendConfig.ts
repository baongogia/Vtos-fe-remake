export interface dtoEdiOperatorScheduleDtl {
  isDeleted?: boolean | null;
  ediOperatorScheduleDtlId?: number | null;
  ediTemplateId?: number | null;
}

export interface dtoEdiOperatorSchedule {
  isDeleted?: boolean | null;
  ediOperatorScheduleId?: number | null;
  strSubject?: string | null;
  strBody?: string | null;
  fileFormat?: string | null;
  transistType?: string | null;
  ediOperatorScheduleDtls: dtoEdiOperatorScheduleDtl[];
}

export interface dtoEdiSendConfig {
  unitKey?: string | null;
  ediOperatorId?: number | null;
  ftpServer?: string | null;
  ftpUsername?: string | null;
  ftpPassword?: string | null;
  isSftp?: boolean | null;
  isPrivateKey?: boolean | null;
  privateKeyDic?: string | null;
  passPhrase?: string | null;
  filePath?: string | null;
  operatorCode?: string | null;
  isAutoStart?: boolean | null;
  ediOperatorSchedule: dtoEdiOperatorSchedule[];
}
