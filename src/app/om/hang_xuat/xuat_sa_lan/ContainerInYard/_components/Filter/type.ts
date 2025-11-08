import { SumCont } from "@/model/rp/dtoSumCont";
import { SelectOption } from "@/model/select";
import { dtoShipSchedule } from "@/model/ship/ship-schedule/shipSchedule";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface FormValues {
  shipKey?: string;
  localSize?: string[];
  cargoType?: string[];
  cntrNoFilter?: string[];
  blockList?: string[];
  areaList?: string[];
  cjModeCD?: string;
  oprCD?: string;
  bargeCD?: string;
  isLocal?: string;
  cTLHQ?: string;
  cmStatus?: string;
  soCongVan?: string;
  isTruckBarge?: string;
  terminalCD?: string;
}

export interface FilterProps {
  shipData: dtoShipSchedule | null;
  selectOption: {
    cargoOptions: SelectOption[];
    blockOptions: SelectOption[];
    areaOptions: SelectOption[];
  };
  onFilter?: (values: any) => void;
  fullData: SumCont;
  listRef: any;
}
