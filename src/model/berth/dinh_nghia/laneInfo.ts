export interface LaneInfo {
  laneName: string | null;
  rotation: [
    {
      portCD?: string | null;
      portSeq?: number | null;
      shortP?: string | null;
      backColor?: string | null;
      foreColor?: string | null;
    }
  ];
}
