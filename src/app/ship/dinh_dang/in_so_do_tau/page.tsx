"use client";
import React, { useState } from "react";
import { Button, Modal } from "antd";
import Ctable from "@/components/basicUI/Ctable";
import { Tabs } from "antd";
import type { TableColumnsType, TableProps, TabsProps } from "antd";
import { Ship } from "@/model/ship/ship-definition/ship";
import Cbutton from "@/components/basicUI/Cbutton";
import InputSearch from "@/components/basicUI/InputSearch";
import "./index.scss";

function PrintShipPlan() {
  const existedShip = localStorage.getItem("selectedData");
  const [selectedRowKey, setSelectedRowKey] = useState<React.Key | null>(null);
  const [selectedData, setSelectedData] = useState<Ship | null>(null);
  const [open, setOpen] = useState(true);

  const showModal = () => {
    setOpen(true);
  };
  const handleCancel = () => {
    setOpen(false);
  };

  const onRowClick = (record: Ship) => {
    if (record.shipId === selectedRowKey) {
      setSelectedRowKey(null);
      setSelectedData(null);
    } else {
      setSelectedRowKey(record.shipId);
      setSelectedData(record);
    }
  };

  const data: Ship[] = [
    {
      shipId: "S001",
      shipName: "Titanic",
      shipBrand: "White Star Line",
      trip: 1,
      year: 1912,
      imVoyNo: 123,
      outVoyNo: 456,
      serviceIn: "1912-04-10",
    },
    {
      shipId: "S002",
      shipName: "Queen Mary",
      shipBrand: "Cunard Line",
      trip: 2,
      year: 1936,
      imVoyNo: 124,
      outVoyNo: 457,
      serviceIn: "1936-05-27",
    },
    {
      shipId: "S003",
      shipName: "Oasis of the Seas",
      shipBrand: "Royal Caribbean",
      trip: 3,
      year: 2009,
      imVoyNo: 125,
      outVoyNo: 458,
      serviceIn: "2009-12-05",
    },
    {
      shipId: "S004",
      shipName: "Symphony of the Seas",
      shipBrand: "Royal Caribbean",
      trip: 4,
      year: 2018,
      imVoyNo: 126,
      outVoyNo: 459,
      serviceIn: "2018-03-31",
    },
    {
      shipId: "S005",
      shipName: "Allure of the Seas",
      shipBrand: "Royal Caribbean",
      trip: 5,
      year: 2010,
      imVoyNo: 127,
      outVoyNo: 460,
      serviceIn: "2010-12-01",
    },
    {
      shipId: "S006",
      shipName: "Harmony of the Seas",
      shipBrand: "Royal Caribbean",
      trip: 6,
      year: 2016,
      imVoyNo: 128,
      outVoyNo: 461,
      serviceIn: "2016-05-29",
    },
    {
      shipId: "S007",
      shipName: "Norwegian Bliss",
      shipBrand: "Norwegian Cruise Line",
      trip: 7,
      year: 2018,
      imVoyNo: 129,
      outVoyNo: 462,
      serviceIn: "2018-05-21",
    },
    {
      shipId: "S008",
      shipName: "Norwegian Joy",
      shipBrand: "Norwegian Cruise Line",
      trip: 8,
      year: 2017,
      imVoyNo: 130,
      outVoyNo: 463,
      serviceIn: "2017-06-27",
    },
    {
      shipId: "S009",
      shipName: "Celebrity Edge",
      shipBrand: "Celebrity Cruises",
      trip: 9,
      year: 2018,
      imVoyNo: 131,
      outVoyNo: 464,
      serviceIn: "2018-12-09",
    },
    {
      shipId: "S010",
      shipName: "Celebrity Apex",
      shipBrand: "Celebrity Cruises",
      trip: 10,
      year: 2020,
      imVoyNo: 132,
      outVoyNo: 465,
      serviceIn: "2020-06-01",
    },
  ];
  const columns: TableColumnsType<Ship> = [
    {
      title: "",
      dataIndex: "key",
      key: "index",
      width: "50px",
      render: (_, __, index) => index + 1,
      fixed: true,
    },
    {
      title: "Mã tàu",
      dataIndex: "shipId",
      key: "shipId",
      width: "100px",
      sorter: (a, b) => a.shipId.localeCompare(b.shipId),
    },
    {
      title: "Tên tàu",
      dataIndex: "shipName",
      key: "shipName",
      sorter: (a, b) => a.shipName.localeCompare(b.shipName),
    },
    {
      title: "Hãng tàu",
      dataIndex: "shipBrand",
      key: "shipBrand",
      sorter: (a, b) => a.shipBrand.localeCompare(b.shipBrand),
    },
    {
      title: "Chuyến đi",
      dataIndex: "trip",
      key: "trip",
      width: "150px",
      sorter: (a, b) => a.trip - b.trip,
    },
    {
      title: "Năm",
      dataIndex: "year",
      key: "year",
      width: "100px",
      sorter: (a, b) => a.year - b.year,
    },
    {
      title: "Số chuyến vào",
      dataIndex: "imVoyNo",
      key: "imVoyNo",
      width: "150px",
      sorter: (a, b) => a.imVoyNo - b.imVoyNo,
    },
    {
      title: "Số chuyến ra",
      dataIndex: "outVoyNo",
      key: "outVoyNo",
      width: "150px",
      sorter: (a, b) => a.outVoyNo - b.outVoyNo,
    },
    {
      title: "Thời gian cập bến",
      dataIndex: "serviceIn",
      key: "serviceIn",
      width: "200px",
      sorter: (a, b) =>
        new Date(a.serviceIn).getTime() - new Date(b.serviceIn).getTime(),
    },
  ];

  const rowClassName = (record: Ship) => {
    return record.shipId === selectedRowKey ? "selected-row" : "";
  };
  const onButtonClick = () => {
    if (selectedData) {
      localStorage.setItem("selectedData", JSON.stringify(selectedData));
      // Trigger a custom event to notify other components that localStorage has changed
      // const storageEvent = new Event("localStorageUpdate");
      // window.dispatchEvent(storageEvent);
      setOpen(false);
    } else {
      console.log("No data selected");
    }
  };
  const onChange: TableProps<Ship>["onChange"] = (
    pagination,
    filters,
    sorter,
    extra
  ) => {
    console.log("params", pagination, filters, sorter, extra);
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Tàu đến cảng",
      children: (
        <>
          <Ctable<Ship>
            columns={columns}
            dataSource={data}
            onChange={onChange}
            rowClassName={rowClassName}
            pageSize={6}
            onRow={(record) => ({
              onClick: () => onRowClick(record),
            })}
          />
        </>
      ),
    },
    {
      key: "2",
      label: "Tàu rời cảng",
      children: "Content of Tab Pane 2",
    },
  ];
  return (
    <>
      {existedShip ? (
        <div>ShipDesign</div>
      ) : (
        <Modal
          title="Chọn tàu"
          open={open}
          width={1000}
          onOk={onButtonClick}
          onCancel={handleCancel}
          className="modal-container"
          footer={[
            <Cbutton key="submit" onClick={onButtonClick}>
              Chọn
            </Cbutton>,
            <Cbutton
              onClick={handleCancel}
              origin={{ color: "white", bgcolor: "#D83232" }}
              key="back"
            >
              Hủy
            </Cbutton>,
          ]}
        >
          <>
            <Tabs defaultActiveKey="1" items={items} />
            <div className="modal-container__search">
              <InputSearch placeholder="Tìm kiếm tàu..." />
            </div>
          </>
        </Modal>
      )}
      <div>
        <Button type="primary" onClick={showModal}>
          Open Modal
        </Button>
      </div>
    </>
  );
}

export default PrintShipPlan;
