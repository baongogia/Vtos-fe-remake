export interface dtoArea {
    id?: string;
    area: string;
    lock?: boolean | null;
    yix: number;
    yiy: number;
    x: number;
    y: number;
    l: number;
    w: number;
    deg: number;
    equNo: string;
    capacity: string;
    areaUse: string;
    areaUse2?: string | null;
    wdChk?: string | null;
    sNaccsChk?: string | null;
    sBondCode?: string | null;
    tgs?: string | null;
    lineCD?: string | null;
    areaCD?: string | null;
    createdBy: string;
    updatedBy?: string | null;
    inUseCount?: number;
  }
  