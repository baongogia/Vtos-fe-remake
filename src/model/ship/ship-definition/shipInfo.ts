export interface ShipInfo {
  id: number;
  bay: number;
  tier: number;
  khoang: number;
}

export interface BayData {
  id?: number;
  uniqueKey?: string;
  unitKey?: string;
  bayAmount: string;
  maxHoldTier: number;
  hatchAmount: number;
}

export interface ShipDataPrint {
  podischarge: string;
  class: string;
  cntr_no: string;
  modified_date: string;
  ship_key: string;
  ship_cd: string;
  ship_year: string;
  ship_voy: string;
  cntr_seq: string;
  created_by: string;
  profstatus: string;
  cntr_class: string;
  opr_cd: string;
  status: string;
  cargo_type_cd: string;
  ntlcnt: string;
  temperature: string;
  dg_cd: string;
  c_v_bay: string;
  c_v_row: string;
  c_v_tier: string;
  iso_sztp: string;
  shift_time: string | null;
  poloading: string;
  fpodischarge: string;
  backcolor: string;
  shortp: string;
  job_type_rf: string;
  isthrught: string;
  hins_cd: string | null;
}
