export interface dtoTerminalInformation {
  id: string;
  portCD: string;
  shortName: string;
  portVi: string;
  portEng: string | null;
  tel: string | null;
  fax: string | null;
  address: string | null;
  email: string | null;
  website: string | null;
  vatCD: string;
  regName: string;
  regNo: string | null;
  repName: string | null;
  certification: string | null;
  accNo: string | null;
  accUSDNo: string | null;
  bankName: string | null;
  cTemp1: string | null;
  cTemp2: string | null;
  isDefault: boolean;
  logo: string | null;
  staffCD: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}
