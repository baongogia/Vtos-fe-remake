export interface PayerData {
  id?: string;
  unitKey?: string;
  cusCD?: string;
  cusName: string;
  vatCode: string;
  address: string;
  paymentType?: string;
  staffCD?: string;
  tel?: string;
  fax?: string;
  email?: string;
  accNo?: string;
  bankName?: string;
  isOpr?: boolean;
  isAgency?: boolean;
  isOwner?: boolean;
  isLogis?: boolean;
  isTrans?: boolean;
  isOther?: boolean;
  isActive?: boolean;
  limit?: number;
  dayAmount?: number;
  cusStatus?: string;
  nameDD?: string;
  jName?: string;
  personalID?: string;
  addDD?: string;
  telDD?: string;
  faxDD?: string;
  emailDD?: string;
  cCardID?: number;
  cHttChk?: string;
  cusCD2?: string;
  shortName?: string;
  discountCategory?: string;
  cmStatus?: string;
  gnrlName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePayerRequest {
  unitKey: string;
  cusName: string;
  vatCode: string; 
  address: string;
}

export interface CreatePayersRequest {
  payers: CreatePayerRequest[];
}


