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
