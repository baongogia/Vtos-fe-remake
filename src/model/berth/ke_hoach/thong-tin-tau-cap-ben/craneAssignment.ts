export interface dtoCraneAssignment {
  dStartTime?: Date | null;
  dEndTime?: Date | null;
  note?: string | null;
  equNo?: string | null;
  berthDate?: Date | null;
}

export interface dtoCraneAssignmentStatus {
  equNo: string;
  detail: string;
  workingPeriod: string;
  dStartTime: Date;
  dEndTime: Date | null;
}