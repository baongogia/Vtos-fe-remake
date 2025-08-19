export interface dtoExchangeRate {
    id: string;
    createdAt: string;
    updatedAt: string;
    unitKey?: string;
    isError?: boolean;
    isSaved?: boolean;
    errorMessages?: string;
    currencyId: string;
    dateOfRate?: Date;
    rate?: string;
  }