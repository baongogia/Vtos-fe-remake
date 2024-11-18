/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterOperationType } from "@chax-at/prisma-filter-common";

export type SearchFilter = {
  key: string;
  type: FilterOperationType;
  value: any;
};
