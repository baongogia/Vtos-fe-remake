export interface dtoFileFormatList {
    id?: string;
    partnerCode: string;
    partnerType: string;
    description?: string | null;
    email?: string | null;
    ccEmail?: string | null;
}

export interface dtoFileNameList {
    id?: string;
    messageId?: string | null;
    partnerCode: string;
    beginString?: string | null;
    fromDateFormat?: string | null;
    toDateFormat?: string | null;
    fileFormat?: string | null;
}