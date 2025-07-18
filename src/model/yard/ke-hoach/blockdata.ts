export interface BlockData {
  id: string;
  block: string;
  mxbay: number;
  mxrow: number;
  mxtier: number;
  x: number;
  y: number;
}
export interface ContainerData {
  id: string;
  cntrNo: string;
  cntrClass: string;
  cmStatus: string;
  block: string;
  cArea: string | null;
  bay: string;
  row: string;
  tier: string;
  position: string;
  oprCd: string;
  isoSztp: string;
  status: string;
  vesselInfo: string;
  imExVoy: string;
  portCd: string;
  pod: string;
  fpod: string;
  cargoType: string;
  weight: string;
  cmdCd: string;
  dateIn: string;
  ngayTonBai: string;
  cusCd: string;
  temperature: string;
  classUnno: string;
  oog: string;
  jobStatus?: string;
  isSearch?: boolean;
  colorContainer?: string;
  cYardJob?: string;
}
