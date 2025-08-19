export interface dtoPayment {
    id: string;
    createdAt: string;
    updatedAt: string;
    unitKey?: string;
    isError?: boolean;
    isSaved?: boolean;
    errorMessages?: string;
    accountCode?: string;
    accountNo?: string;
    accountType?: string;
    accountName?: string;
}