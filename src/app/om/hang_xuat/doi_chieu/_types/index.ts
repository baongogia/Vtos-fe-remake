export interface FormValues {
  shipKey?: string;
  opr?: string;
  status?: string;
  cntrNo?: string[];
  matchOption?: string;
  option?: string;
}

export interface ChangedValue {
  mnfLdId: string; // id là kiểu number
  data: { [key: string]: string }; // data là đối tượng chứa các trường với giá trị string
}
