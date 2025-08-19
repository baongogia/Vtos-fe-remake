export interface dtoUnitCode {
  id: string;
  createdAt: string;
  updatedAt: string;
  unitCode: string; 
  unitNM: string; 
  unitKey?: string;
  isError?: boolean;
  isSaved?: boolean;
  errorMessages?: string;
}