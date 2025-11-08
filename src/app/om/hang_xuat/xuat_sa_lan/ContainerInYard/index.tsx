/* eslint-disable @typescript-eslint/no-explicit-any */
import LayoutContent from "@/components/layoutContent";
import React, { useState, useRef } from "react";
import Filter from "./_components/Filter";
import { useSelectData } from "@/hooks/useSelectData";
import { ContainerInYardProps } from "./types/prop";
import ContainerList from "./_components/ContainerList";
import { FormValues } from "./_components/Filter/type";
import { SumCont } from "@/model/rp/dtoSumCont";
import SearchContainer from "@/components/SearchContainer";
import { ContainerInYardRef } from "./_components/ContainerList/prop";

function ContainerInYard({ shipData }: ContainerInYardProps) {
  const selectOption = useSelectData({
    fetchCargoType: true,
    fetchBlock: true,
    fetchArea: true,
  });
  const [form, setForm] = React.useState<FormValues>();
  const listRef = useRef<ContainerInYardRef>(null);
  const [fullData, setFullData] = useState<SumCont>({});
  const [isSearchContainerOpen, setIsSearchContainerOpen] = useState(false);
  const [cntrNoList, setCntrNoList] = useState<string[]>([]);

  return (
    <>
      <LayoutContent
        layoutType={4}
        option={{ floatButton: true }}
        content1={
          <>
            <Filter
              selectOption={selectOption}
              shipData={shipData}
              listRef={listRef}
              onFilter={(value) => {
                setForm(value);
              }}
              fullData={fullData}
              onOpenSearch={() => setIsSearchContainerOpen(true)}
              cntrNoList={cntrNoList}
            />
          </>
        }
        content2={
          <>
            <ContainerList
              ref={listRef}
              shipData={shipData}
              form={form}
              setFullData={setFullData}
            />
          </>
        }
      />

      <SearchContainer
        isOpen={shipData?.shipKey ? isSearchContainerOpen : false}
        onClose={() => setIsSearchContainerOpen(false)}
        onSubmit={(data: string[]) => {
          setCntrNoList(data || []);
          setIsSearchContainerOpen(false);
        }}
      />
    </>
  );
}

export default ContainerInYard;
