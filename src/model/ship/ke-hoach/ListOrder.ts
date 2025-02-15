export interface dtoContainer {
    seq: number | null;
    equNo: string | null;
    lock: boolean;
  }
  
  export interface dtoHatchData {
    hatchIndex: number;
    deck: dtoContainer | null; 
    hold: dtoContainer | null; 
  }
  
  export interface dtoImExSeq {
    IM: dtoHatchData[];
    EX: dtoHatchData[];
  }
  