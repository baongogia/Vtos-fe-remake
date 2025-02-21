export interface dtoAllocation {
    bay: string;
    io: string;
}

export interface dtoAllocationRequest {
    shipKey: string;
    listBay: dtoAllocation[];
}
  

export interface dtoUnAllocation {
    bay: string;
    io: string;
}

export interface dtoUnallocationRequest {
    shipKey: string;
    listBay: dtoUnAllocation[];
}