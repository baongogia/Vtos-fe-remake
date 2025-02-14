export interface dtoBayHatchArrange {
    hatchIndex: number;
    deckTier: number;
    holdTier: number;
  }
  
  export interface dtoHatchArrange {
    maxBay: string;
    count: number;
    bayHatch: dtoBayHatchArrange[];
  }
  