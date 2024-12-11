export interface dtoHoldCont_OM {
    id?: number;
    // idNum: number;
    createdAt?: Date;
    updatedAt?: Date;
    cntrNo?: string | null;
    oprID?: string | null;
    isoSZTP?: string | null;
    localSZPT?: string | null;
    expDate?: Date | null;
    holdReason?: string | null;
    status?: string | null;
    createdBy: string;
    updatedBy?: string | null;
    inUseCount?: number;
  }