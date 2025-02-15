export interface dtoSlot {
    slot: number;
    qty: number;
  }
  
  export interface dtoHatchData {
    hatchIndex: number;
    deck: dtoSlot | null; 
    hold: dtoSlot | null; 
  }
  
  export interface dtoImExQty {
    totalImQty: number;
    totalExQty: number;
    IM: dtoHatchData[];
    EX: dtoHatchData[];
  }
  