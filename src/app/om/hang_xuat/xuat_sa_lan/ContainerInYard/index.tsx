import LayoutContent from "@/components/layoutContent";
import React from "react";
import Filter from "./_components/Filter";
import { useSelectData } from "@/hooks/useSelectData";
import { ContainerInYardProps } from "./types/prop";
import ContainerList from "./_components/ContainerList";
import { FormValues } from "./_components/Filter/type";

function ContainerInYard({ shipData }: ContainerInYardProps) {
  const selectOption = useSelectData({
    fetchCargoType: true,
    fetchBlock: true,
    fetchArea: true,
  });
  const [form, setForm] = React.useState<FormValues>();
  return (
    <LayoutContent
      layoutType={4}
      option={{ floatButton: true }}
      content1={
        <>
          <Filter
            selectOption={selectOption}
            shipData={shipData}
            onFilter={(value) => {
              setForm(value);
            }}
          />
        </>
      }
      content2={
        <>
          <ContainerList shipData={shipData} form={form} />
        </>
      }
    />
  );
}

export default ContainerInYard;
