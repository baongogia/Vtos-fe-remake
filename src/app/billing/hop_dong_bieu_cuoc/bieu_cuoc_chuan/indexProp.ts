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
  dateRange: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null;
  startDate: dayjs.Dayjs | null;
  endDate: dayjs.Dayjs | null;
  reference: string;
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
