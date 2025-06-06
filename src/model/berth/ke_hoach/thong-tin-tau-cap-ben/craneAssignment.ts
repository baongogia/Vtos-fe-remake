export interface dtoCraneAssignment {
  id?: string;
  shipKey: string;
  equNo?: string | null;
  dStartTime?: Date | null;
  dEndTime?: Date | null;
  berthDate?: Date | null;
  note?: string | null;
  isUnchecked?: boolean;
  check?: boolean;
}

export interface dtoCraneAssignmentStatus {
  equNo: string;
  detail: string;
  workingPeriod: string;
  dStartTime: Date;
  dEndTime: Date | null;
}
