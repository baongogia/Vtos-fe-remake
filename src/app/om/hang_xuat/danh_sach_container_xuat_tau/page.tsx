"use client";
import LayoutContent from "@/components/layoutContent";
import { Col, Row, Tabs } from "antd";
import { TabsProps } from "antd/lib";
import { useTranslations } from "next-intl";
import FinalLoadList from "./FinalLoadList";
import TemporaryLoadList from "./TemporaryLoadList";
import PreBooked from "./PreBooked";
import InputShip from "@/components/chooseShip";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Define the SharedDirectory interface

function ContainerShippingList() {
  const t = useTranslations("ContainerShippingList");
  const items: TabsProps["items"] = [
    {
      key: "1",
      label: t("temporaryLoadList"), // Translated key for "Danh sách tải tạm thời"
      children: (
        <>
          <TemporaryLoadList />
        </>
      ),
    },
    {
      key: "2",
      label: t("preBooked"), // Translated key for "Đã đặt Trước"
      children: <PreBooked />,
    },
    {
      key: "3",
      label: t("finalLoadList"), // Translated key for "Danh sách tải cuối cùng"
      children: <FinalLoadList />,
    },
  ];
  return (
    <>
      <LayoutContent
        layoutType={4}
        content1={
          <>
            <Row className="gutter-row">
              <Col className="" span={5}>
                <InputShip />
              </Col>
            </Row>
            <Tabs defaultActiveKey="1" items={items} />
          </>
        }
        content2={<p>a</p>}
      />
    </>
  );
}

export default ContainerShippingList;
