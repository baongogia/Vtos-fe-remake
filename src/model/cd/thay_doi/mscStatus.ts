export interface dtoContainerDetail {
  id?: string | null;
  code?: string | null;
  status?: string | null;
  dateIn?: string | null;
  dateOut?: string | null;
}

export interface dtoMscStatus {
  id?: string | null;
  code?: string | null;
  cntrNo?: string | null;
  oprCD?: string | null;
  isoSZTP?: string | null;
  localSZPT?: string | null;
  contConditionBefore?: string | null;
  inprocessDate?: string | null;
  noteBefore?: string | null;
  contConditionAfter?: string | null;
  completedDate?: string | null;
  noteAfter?: string | null;
  cntrDetail?: dtoContainerDetail | null;
}
