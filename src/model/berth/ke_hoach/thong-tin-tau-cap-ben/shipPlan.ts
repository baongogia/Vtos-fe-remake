export interface dtoShipPlan {
  imVoy?: string;
  exVoy?: string;
  topTier?: string | null;
  fromPos?: string | null;
  loadQty?: string | null;
  bbQty?: string | null;
  disQty?: string | null;
  shiftQty?: string | null;
  tsQty?: string | null;
  yardOpen?: Date | null;
  yardClose?: Date | null;
  btr?: Date | null;
  eta?: Date | null;
  etb?: Date | null;
  etw?: Date | null;
  etc?: Date | null;
  ata?: Date | null;
  atw?: Date | null;
  berthDate?: Date | null;
  atc?: Date | null;
  atd?: Date | null;
  atcd?: Date | null;
  atwl?: Date | null;
  etd?: Date | null;
  pilotOn?: Date | null;
  pilotOff?: Date | null;
}
