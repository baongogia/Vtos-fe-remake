import { dtoShipSchedule } from "@/model/ship/ship-schedule/shipSchedule";
import { FormValues } from "../Filter/type";

export interface ContainerListProps {
  shipData: dtoShipSchedule;
  form?: FormValues;
}
