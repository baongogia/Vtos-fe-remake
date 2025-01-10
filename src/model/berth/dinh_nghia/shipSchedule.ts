interface LaneDetail {
  portSeq?: number;
  portCD?: string;
  shortP?: string;
  backColor?: string;
  foreColor?: string;
}

export interface LaneSchedule {
  laneCD?: string;
  laneName?: string;
  laneDtl?: LaneDetail[];
  oprs?: string[];
  fpods?: string[];
}
