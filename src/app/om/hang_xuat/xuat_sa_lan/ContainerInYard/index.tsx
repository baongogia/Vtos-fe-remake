/* eslint-disable @typescript-eslint/no-explicit-any */
import LayoutContent from "@/components/layoutContent";
import React, { useState } from "react";
import Filter from "./_components/Filter";
import { useSelectData } from "@/hooks/useSelectData";
import { ContainerInYardProps } from "./types/prop";
import ContainerList from "./_components/ContainerList";
import { FormValues } from "./_components/Filter/type";
import { SumCont } from "@/model/rp/dtoSumCont";

function ContainerInYard({ shipData }: ContainerInYardProps) {
  const selectOption = useSelectData({
    fetchCargoType: true,
    fetchBlock: true,
    fetchArea: true,
  });
  const [form, setForm] = React.useState<FormValues>();
  const [fullData, setFullData] = useState<SumCont>({});
  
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
            fullData={fullData}
          />
        </>
      }
      content2={
        <>
          <ContainerList shipData={shipData} form={form} setFullData={setFullData}/>
        </>
      }
    />
  );
}

export default ContainerInYard;
