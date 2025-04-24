export interface dtoRfOnOffCommand {
  id?: string | null;
  // createdAt?: string | null;
  // updatedAt?: string | null;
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

interface ContainerDetail {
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

export interface UpdateRefeerOnOff {
  cargoType?: string | null;
  isoSztp?: string | null;
  expPluginDate?: string | null; // Date in ISO format
  cntrNo?: string | null;
  localSztp?: string | null;
  oprCode?: string | null;
  cCam?: boolean | null;
  cRut?: boolean | null;
  inTemp?: string | null;
  outTemp?: string | null;
  datePlugIn?: string | null; // Date in ISO format
  datePlugOut?: string | null; // Date in ISO format
  dateOut?: string | null; // Date in ISO format
  fDate?: string | null; // Date in ISO format
  chuongCam?: string | null;
  chuongRut?: string | null;
  note?: string | null;
  vent?: number | null;
  ventUnit?: string | null;
  cntrDetailCD?: string | null; // Assuming this is a string; modify if needed
}


