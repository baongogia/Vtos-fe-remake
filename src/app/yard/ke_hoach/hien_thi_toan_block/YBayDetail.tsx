/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import "./YBayDetail.scss";

type YBayDetailProps = {
  MXBAY: number;
  MXROW: number;
  MXTIER: number;
  SIZE: any;
};

const dataDetail = [
  {
    cArea: null,
    cBlock: "A2",
    cBay: "05",
    cRow: "01",
    cTier: "3",
    rowguid: "0E8B6896-57E6-492C-9093-B57E739C950C",
    ShipKey: "HABL20230922043825",
    ID: 3803,
    CntrClass: 1,
    CntrNo: "NTAU0000002",
    Status: "F",
    BLNo: "BLNO2",
    SealNo: "19",
    Port_CD: "VNDAD",
    OprID: "HAC",
    CmdID: 214,
    DateIn: "2023-10-11 09:44:40.103",
    CMStatus: "O",
    ShipID: "HABL",
    ShipYear: 2023,
    ShipVoy: "0010",
    ISO_SZTP: "20DC",
    CWeight: 1.0,
    CMDWeight: 1,
  },
  {
    cArea: null,
    cBlock: "A2",
    cBay: "06",
    cRow: "04",
    cTier: "1",
    rowguid: "E76EDE44-1FBF-4EC8-91B2-F4383607CA18",
    ShipKey: "HAWT20230905090742",
    ID: 912,
    CntrClass: 1,
    CntrNo: "HLBU3336251",
    Status: "F",
    BLNo: "HLCUMTR230722995",
    SealNo: "1622452",
    Port_CD: "HKHKG",
    OprID: "HAL",
    CusID: "KHL26568",
    CmdID: "SOBE",
    DateIn: "2023-09-26 21:57:29.427",
    CMStatus: "S",
    ShipID: "HAWT",
    ShipYear: 2023,
    ShipVoy: "0005",
    ISO_SZTP: "40HC",
    CWeight: 30.11,
    CMDWeight: 0,
  },
  {
    cArea: null,
    cBlock: "A2",
    cBay: "06",
    cRow: "02",
    cTier: "1",
    rowguid: "2577255E-E7B9-49B5-B163-C1861D95D820",
    ShipKey: "HALI20230915222950",
    ID: 1530,
    CntrClass: 1,
    CntrNo: "TCNU8709364",
    Status: "F",
    BLNo: "HACSGN230901605",
    SealNo: "273787",
    Port_CD: "VNSGN",
    OprID: "HAC",
    CusID: "0108111428",
    CmdID: "THEPTICHE",
    DateIn: "2023-09-28 21:28:53.953",
    CMStatus: "S",
    ShipID: "HALI",
    ShipYear: 2023,
    ShipVoy: "0022",
    ISO_SZTP: "40HC",
    CWeight: 22.32,
    CMDWeight: 0,
  },
  {
    cArea: null,
    cBlock: "A2",
    cBay: "06",
    cRow: "01",
    cTier: "2",
    rowguid: "94A3E2E1-DAEE-4AA6-8AF2-2116336F15C5",
    ShipKey: "HAWT20230905090742",
    ID: 1646,
    CntrClass: 1,
    CntrNo: "HLBU1133548",
    Status: "F",
    BLNo: "HLCUMTR230722995",
    SealNo: "1622203",
    Port_CD: "HKHKG",
    OprID: "HAL",
    CusID: "KHL26568",
    CmdID: "SOBE",
    DateIn: "2023-09-26 22:00:23.130",
    CMStatus: "S",
    ShipID: "HAWT",
    ShipYear: 2023,
    ShipVoy: "0005",
    ISO_SZTP: "40DC",
    CWeight: 30.24,
    CMDWeight: 0,
  },
  {
    cArea: null,
    cBlock: "A2",
    cBay: "06",
    cRow: "03",
    cTier: "1",
    rowguid: "7D4A95C1-CE61-415E-A58A-4D69EC95BF08",
    ShipKey: "HALI20230905080642",
    ID: 2280,
    CntrClass: 1,
    CntrNo: "CAIU9616030",
    Status: "F",
    BLNo: "HACSGN230900934",
    SealNo: "19612696",
    Port_CD: "VNSGN",
    OprID: "SOC",
    CusID: "0106812107",
    CmdID: "BOGI",
    DateIn: "2023-09-21 15:44:57.120",
    CMStatus: "S",
    ShipID: "HALI",
    ShipYear: 2023,
    ShipVoy: "0021",
    ISO_SZTP: "40HC",
    CWeight: 28.0,
    CMDWeight: 0,
  },
  {
    cArea: null,
    cBlock: "A2",
    cBay: "06",
    cRow: "02",
    cTier: "2",
    rowguid: "2B7B7054-BF39-4B9E-9B92-4D1FC96D48DF",
    ShipKey: "DYTR20230824013330",
    ID: 2746,
    CntrClass: 1,
    CntrNo: "SEGU5473807",
    Status: "F",
    BLNo: "PCSLKYHPC2300397",
    SealNo: "DYL619176",
    Port_CD: "KRKAN",
    OprID: "DYS",
    CusID: "KH20210222084849",
    CmdID: "SAC",
    DateIn: "2023-09-20 01:52:29.053",
    CMStatus: "S",
    ShipID: "DYTR",
    ShipYear: 2023,
    ShipVoy: "0017",
    ISO_SZTP: "40HC",
    CWeight: 25.3,
    CMDWeight: 0,
  },
  {
    cArea: null,
    cBlock: "A2",
    cBay: "06",
    cRow: "01",
    cTier: "1",
    rowguid: "9E536C8D-6516-42F0-BD4C-F0C11D264C6C",
    ShipKey: "HABL20230915221820",
    ID: 2216,
    CntrClass: 1,
    CntrNo: "HLXU8557756",
    Status: "F",
    BLNo: "HLCUBSC2306BFEA1",
    SealNo: "0114125",
    Port_CD: "VNVUT",
    OprID: "HAL",
    CusID: "KHL156656",
    CmdID: "DDGWS",
    DateIn: "2023-09-23 15:58:52.297",
    CMStatus: "S",
    ShipID: "HABL",
    ShipYear: 2023,
    ShipVoy: "0008",
    ISO_SZTP: "40HC",
    CWeight: 29.75,
    CMDWeight: 0,
  },
];

const YBayDetail: React.FC<YBayDetailProps> = ({
  MXBAY,
  MXROW,
  MXTIER,
  SIZE,
}) => {
  const dataRow = Array.from({ length: MXROW }, (_, i) =>
    (i + 1).toString().padStart(2, "0")
  );
  const dataTier = Array.from({ length: MXTIER }, (_, i) => (i + 1).toString());

  return (
    <>
      {/* Tên MXBAY */}
      <div
        style={{
          display: `${SIZE.nameDisplay}`,
          fontSize: `${SIZE.nameFontSize}`,
          fontWeight: "bold",
          textAlign: "left",
          marginBottom: "10px",
          marginLeft: "35px",
        }}
      >
        <h1>Bay ({MXBAY})</h1>
      </div>
      <div className="grid-wrapper">
        {/* Hiển thị trục dọc (Tier) bên trái */}
        <div
          className="grid-tiers"
          style={{
            gap: `${SIZE.gridTiersGap}`,
            marginBottom: `${SIZE.gridTiersMarginBottom}`,
            display: `${SIZE.gridTiersDisplay}`,
          }}
        >
          {dataTier.map((tier, i) => (
            <div key={i} className="tier-label">
              {tier}
            </div>
          ))}
        </div>

        {/* Hiển thị nội dung chính */}
        <div className="grid-content">
          {[...Array(MXTIER)].map((_, tierIndex) => (
            <div key={tierIndex} className="grid-row">
              {[...Array(MXROW)].map((_, rowIndex) => {
                // Lọc dữ liệu container theo row và tier
                const cellData = dataDetail.find(
                  (d) =>
                    parseInt(d.cRow) === rowIndex + 1 &&
                    parseInt(d.cTier) === tierIndex + 1
                );

                return (
                  <div
                    key={rowIndex}
                    className="grid-cell"
                    style={{
                      width: `${SIZE.gridCellsWidth}`,
                      height: `${SIZE.gridCellHeight}`,
                      border: `${SIZE.gridCellBorder}`,
                    }}
                  >
                    {cellData ? (
                      <div className="container-box">
                        {SIZE.type === "sizeMedium" && (
                          <>
                            <br />
                            {cellData.OprID}
                            <br />
                            {cellData.CWeight} T
                            <br />
                            {cellData.Status}
                          </>
                        )}
                        {SIZE.type === "sizeLarge" && (
                          <>
                            {cellData.CntrNo}
                            <br />
                            {cellData.ISO_SZTP}
                            <br />
                            {cellData.OprID}
                            <br />
                            {cellData.CWeight} T
                            <br />
                            {cellData.Status}
                          </>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Hiển thị trục ngang (Row) bên dưới */}
      <div className="grid-rows" style={{ display: `${SIZE.gridRowDisplay}` }}>
        {dataRow.map((row, i) => (
          <div
            key={i}
            className="row-label"
            style={{ width: `${SIZE.rowLabelWidth}` }}
          >
            {row}
          </div>
        ))}
      </div>
    </>
  );
};

export default YBayDetail;
