import { dtoShipSchedule } from "@/model/ship/ship-schedule/shipSchedule";
import { FormValues } from "../Filter/type";
import { SumCont } from "@/model/rp/dtoSumCont";

export interface ContainerListProps {
  shipData: dtoShipSchedule;
  form?: FormValues;
  setFullData: (data: SumCont) => void;
}

export interface ContainerInYardRef {
  onQuery?: (shipKey?: string, form?: FormValues) => void;
}
