/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  FilterBuilder,
  FilterOperationType,
} from "@chax-at/prisma-filter-common";

interface ISingleFilter<T = any> {
  field: string;
  type: FilterOperationType;
  value: T;
}

interface ISingleOrder {
  field: string;
  dir: "asc" | "desc";
}

interface FilterQueryStringTypeItem {
  key: string;
  type: FilterOperationType;
  value: any;
  dir?: "asc" | "desc";
}

type FilterQueryStringType = FilterQueryStringTypeItem[];

export const filterQueryString = (
  listFilter: FilterQueryStringType,
  orderFilter: ISingleOrder[] = []
) => {
  const filter: ISingleFilter<any>[] = [];
  const order: ISingleOrder[] = [];

  listFilter.forEach((itemFilter) => {
    const filterItem: ISingleFilter<any> = {
      field: itemFilter.key,
      type: itemFilter.type,
      value: itemFilter.value,
    };
    filter.push(filterItem);

    // Chỉ thêm order nếu có dir
    if (itemFilter.dir) {
      const orderItem: ISingleOrder = {
        field: itemFilter.key,
        dir: itemFilter.dir,
      };
      order.push(orderItem);
    }
  });

  return FilterBuilder.buildFilterQueryString({
    // limit: process.env.NEXT_PUBLIC_LIMIT_QUERY
    //   ? parseInt(process.env.NEXT_PUBLIC_LIMIT_QUERY, 10)
    //   : 10, // Chuyển đổi sang number hoặc dùng giá trị mặc định
    offset: process.env.NEXT_PUBLIC_OFFSET_QUERY
      ? parseInt(process.env.NEXT_PUBLIC_OFFSET_QUERY, 10)
      : 0, // Chuyển đổi sang number hoặc dùng giá trị mặc định
    filter,
    order: [...order, ...orderFilter],
  });
};
