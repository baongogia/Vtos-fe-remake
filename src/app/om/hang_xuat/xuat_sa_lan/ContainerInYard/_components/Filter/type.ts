import { SumCont } from "@/model/rp/dtoSumCont";
import { SelectOption } from "@/model/select";
import { dtoShipSchedule } from "@/model/ship/ship-schedule/shipSchedule";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface FormValues {
  shipKey?: string;
  localSize?: string[];
  cargoType?: string[];
  block?: string[];
  area?: string[];
  method?: string;
  oprCd?: string;
  brage?: string;
  isLocal?: string;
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
}
