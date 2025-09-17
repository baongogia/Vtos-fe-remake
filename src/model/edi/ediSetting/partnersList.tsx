export interface dtoPartnersList {
  id?: string;
  unitKey?: string;
  operatorCode: string;
  operatorType: string;
  description?: string | null;
  email?: string | null;
  isSender?: boolean | null;
  senderId?: string | null;
  locationId?: string | null;
  relatedString?: string | null;
  relatedDateFormat?: string | null;
  ccEmail?: string | null;
  prepartionDate?: Date | null;
}

export interface dtoPartnerSchedulesList {
  id?: string;
  messageType?: string | null;
  partnerCode?: string | null;
  partnerType?: string | null;
  messageId?: string | null;
  timeFrom?: string | null;
  timeTo?: string | null;
  sendAt?: string | null;
  strSubject?: string | null;
  strBody?: string | null;
  dateFormat?: string | null;
}
