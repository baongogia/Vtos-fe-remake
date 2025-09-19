export interface dtoEdiOperatorScheduleDtl {
  isDeleted?: boolean | null;
  ediOperatorScheduleDtlId?: number | null;
  ediTemplateId?: number | null;
}

export interface dtoEdiOperatorSchedule {
  isDeleted?: boolean | null;
  ediOperatorScheduleId?: number | null;
  operatorCode?: string | null;
  messageType?: string | null;
  strSubject?: string | null;
  strBody?: string | null;
  fileFormat?: string | null;
  terminalCode?: string | null;
  ediOperatorScheduleDtls: dtoEdiOperatorScheduleDtl[];
}

export interface dtoEdiSendConfig {
  unitKey?: string | null;
  ediOperatorId?: number | null;
  operatorCode?: string | null;
  locationId?: string | null;
  senderId?: string | null;
  description?: string | null;
  email?: string | null;
  ccEmail?: string | null;
  relatedString?: string | null;
  relatedDateFormat?: string | null;
  isSftp?: boolean | null;
  isPrivateKey?: boolean | null;
  terminalCode?: string | null;
  ftpServer?: string | null;
  ftpUsername?: string | null;
  ftpPassword?: string | null;
  privateKeyDic?: string | null;
  passPhrase?: string | null;
  filePath?: string | null;
  isAutoStart?: boolean | null;
  ediOperatorSchedule: dtoEdiOperatorSchedule[];
}
