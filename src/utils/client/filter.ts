/* eslint-disable @typescript-eslint/no-explicit-any */
type FilterParamsType = {
  key: string;
  value: any;
}[];

export const filterQueryStringParams = (listFilter: FilterParamsType) => {
  if (listFilter.filter((item) => !!item.value).length > 0) {
    let filter: string = "?";
    listFilter.forEach((itemFilter, index) => {
      if (!!itemFilter)
        filter += `${itemFilter.key}=${itemFilter.value}${
          listFilter.length - 1 === index ? "" : "&"
        }`;
    });
    return filter;
  } else return "";
};
