/* eslint-disable @typescript-eslint/no-explicit-any */
import { FilterOperationType } from "@chax-at/prisma-filter-common";

type SortOrder = "asc" | "desc";

export type SearchFilter = {
  key: string;
  type: FilterOperationType;
  value: any;
};

export type OrderFilter = {
  field: string;
  dir: SortOrder;
};
