/* eslint-disable @typescript-eslint/no-explicit-any */
import InputShip from "@/components/chooseShip";
import type { FormInstance } from "antd";
import { Form } from "antd";
import React from "react";
import { FormValues } from "../../types";

type Props = {
  form: FormInstance<FormValues>;
  onFinish: () => void;
  t?: (k: string) => string;
};

const Filter: React.FC<Props> = ({ form, onFinish }) => {
  return (
    <Form form={form} layout="inline" onFinish={onFinish}>
      <Form.Item name="shipKey">
        <InputShip
        isAllVB
          onSelectShip={(s: any) => {
            form.submit();
            form.setFieldsValue({ shipKey: s?.shipKey });
          }}
        />
      </Form.Item>
    </Form>
  );
};

export default Filter;
