import dayjs from "dayjs";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface FilterRef {
  submitForm: () => void;
  getFormValues: () => any;
  validateForm: () => Promise<boolean>;
  resetForm: () => void;
  refetch: () => void;
}
export interface FormValues {
  template: string;
  lane: string;
  paymentType: string;
  payer: string;
  operationCode: string;
  refRmk: string;
  dateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null;
  nickName: string;
  startDate: dayjs.Dayjs | null;
  endDate: dayjs.Dayjs | null;
}

export interface FilterProps {
  onFinish: (values: FormValues) => void;
  onValueData(
    tariffCodeOptions: {
      label: string;
      value: string;
      description?: string;
    }[]
  ): void;
  onReset?: () => void;
}
