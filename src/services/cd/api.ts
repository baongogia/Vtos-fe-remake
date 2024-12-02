import api from "@/config/axios";
import { SearchFilter } from "../search";
import { filterQueryString } from "@/utils/client/filterQueryString ";

//Thay đổi công việc cổng
export const getGateOperation = (
  searchFilter: SearchFilter[] = [],
  fromDate?: string,
  toDate?: string,
  cntrNo?: string,
  gateJob?: string
) => {
  const queryString = filterQueryString(searchFilter);
  let url = `/v1/changeData/gate-operation?${queryString}`;
  if (fromDate !== undefined) {
    url += `&fromDate=${fromDate}`;
  }
  if (toDate !== undefined) {
    url += `&toDate=${toDate}`;
  }
  if (cntrNo !== undefined) {
    url += `&cntrNo=${cntrNo}`;
  }
  if (gateJob !== undefined) {
    url += `&gateJob=${gateJob}`;
  }
  return api.get(url);
};
