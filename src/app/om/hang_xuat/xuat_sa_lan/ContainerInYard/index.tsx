import LayoutContent from "@/components/layoutContent";
import React from "react";
import Filter from "./_components/Filter";
import { useSelectData } from "@/hooks/useSelectData";
import { ContainerInYardProps } from "./types/prop";
import ContainerList from "./_components/ContainerList";

function ContainerInYard({ shipData }: ContainerInYardProps) {
  const selectOption = useSelectData({
    fetchCargoType: true,
    fetchBlock: true,
    fetchArea: true,
  });
  return (
    <LayoutContent
      layoutType={4}
      option={{ floatButton: true }}
      content1={
        <>
          <Filter selectOption={selectOption} shipData={shipData} />
        </>
      }
      content2={
        <>
          <ContainerList />
        </>
      }
    />
  );
}

export default ContainerInYard;
