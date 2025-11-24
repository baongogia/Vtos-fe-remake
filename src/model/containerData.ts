export interface ContainerData {
  id: string;
  cntrNo: string;
  oprCD: string;
  cntrDetailCD: string;
  isoSztp: string;
  status: string;
  vesselInfo?: string | null;
  imExVoy?: string | null;
  contCondition: string | null;
  cBlock: string;
  cBay: string;
  cRow: string;
  cTier: string;
  TruckNo: string;
  cmdWeight: string;
  pod: string | null;
  cntrClassCD: string | null;
  contCode: string | null;
  cYardJob?: string;
  ctractor?: string;
  isFromCard?: boolean;
  isTail?: boolean;
}
