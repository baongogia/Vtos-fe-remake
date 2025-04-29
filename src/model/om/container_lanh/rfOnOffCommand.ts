export interface dtoRfOnOffCommand {
  id?: string | null;
  // createdAt?: string | null;
  // updatedAt?: string | null;
  unitKey?: string;
  code?: number | null;
  shipKey: string;
  shipCD?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  cntrClass?: string | null;
  cntrNo?: string | null;
  oprCD?: string | null;
  localSztp?: string | null;
  isoSztp?: string | null;
  status?: string | null;
  cargoType?: string | null;
  yardLocation?: string | null;
  shipLocation?: string | null;
  temperature?: string | null;
  vent?: number | null;
  ventUnit?: string | null;
  dateIn?: Date | null;
  cCam?: boolean | null;
  chuongCam?: string | null;
  inTemp?: string | null;
  datePlugIn?: Date | null;
  dateOut?: Date | null;
  cRut?: boolean | null;
  chuongRut?: string | null;
  outTemp?: string | null;
  datePlugOut?: Date | null;
  expPluginDate?: Date | null;
  note?: string | null;
  fDate?: Date | null;
  cusCD?: string | null;
  paymentType?: string | null;
  paymentChk?: boolean | null;
  draftInvNo?: string | null;
  cntrDetailCD?: string | null;
  statusSave?: string | null;
  cntrDetail?: ContainerDetail | null;
}

export interface ContainerDetail {
  unitKey?: string;
  id?: string | null;
  shipKey: string;
  shipCD?: string | null;
  shipYear?: string | null;
  shipVoy?: string | null;
  cntrClassCD?: string | null;
  oprCD?: string | null;
  isoSztp?: string | null;
  localSztp?: string | null;
  status?: string | null;
  yardLocation?: string | null;
  shipLocation?: string | null;
  temperature?: string | null;
  vent?: number | null;
  ventUnit?: string | null;
  dateIn?: Date | null;
  datePlugIn?: Date | null;
  note?: string | null;
  cargoTypeCD?: string | null;
}

export interface CreateRefeerOnOff {
  unitKey?: string;
  id?: string | null;
  shipKey: string;
  shipCD: string;
  shipYear: string;
  shipVoy: string;
  data: DataRefeerOnOff[];
}

export interface UpdateRefeerOnOff {
  data: DataUpdateRefeerOnOff[];
}

export interface DataRefeerOnOff {
  isNew?: boolean;
  unitKey?: string;
  id?: string | null;
  cntrClass: string;
  cntrNo: string;
  oprCode?: string | null;
  localSztp?: string | null;
  isoSztp?: string | null;
  status?: string | null;
  yardLocation?: string;
  shipLocation?: string;
  temperature?: string | null;
  vent?: number | null;
  ventUnit?: string | null;
  dateIn: Date;
  cCam: boolean;
  chuongCam: string;
  inTemp: string;
  datePlugIn: Date;
  dateOut: Date;
  cRut: boolean;
  chuongRut: string;
  outTemp: string;
  datePlugOut: Date;
  note?: string | null;
  cntrDetailCD: string;
  paymentType?: string | null;
  paymentChk: boolean;
  fDate?: Date | null;
}

export interface DataUpdateRefeerOnOff {
  rfOnOffId: number;
  cCam?: boolean;
  inTemp?: string;
  datePlugIn?: Date;
  chuongCam?: string;
  cRut?: boolean;
  outTemp?: string;
  datePlugOut?: Date;
  dateOut: Date;
  chuongRut?: string;
  note?: string | null;
}
