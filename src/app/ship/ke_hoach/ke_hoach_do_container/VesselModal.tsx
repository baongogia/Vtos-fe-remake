// "use client";
// import React, { useState, useRef, useMemo, useEffect } from 'react';
// import { Modal, Row, Col } from 'antd';
// import Cselect from '@/components/basicUI/Cselect';
// import AgGridComponent from '@/components/basicUI/cTableAG';
// import { ColDef } from '@ag-grid-community/core';
// import { useTranslations } from 'next-intl';
// import { AgGridReact } from '@ag-grid-community/react';
// import Cbutton from '@/components/basicUI/Cbutton';

// interface VesselModalProps {
//     // isModalOpen: () => void;
//     // title: string;
//     handleOk: () => void;
//     handleCancel: () => void;
// }

// interface vesselList {
//     Vesselid: number;
//     containerNumber: string;
//     position: string;
//     operator: string;
//     isoSize: string;
//     fe: string;
//     handlingInstructions: string;
//     cargoType: string;
//     weightGroup: string;
//     cargoClass: string;
//     temperature: number | null;
//     classCode: string;
//     unno: string;
//     yardPosition: string;
//     block: string;
//     bay: number;
//     row: number;
//     tier: number;
//     area: string;
//     notes: string;
// }

// const VesselModal: React.FC<VesselModalProps> = ({
//     handleOk,
//     handleCancel,
// }) => {
//     //   const gridRef = useRef<any>(null);
//     const t = useTranslations("ContainerLoadingPlan");
//     const gridRef = useRef<AgGridReact>(null);
//     const [activeButton, setActiveButton] = useState<string | null>(null);



//     const [rowData, setRowData] = useState<vesselList[]>([
//         {
//             Vesselid: 101,
//             containerNumber: "CNSH001",
//             position: "A1",
//             operator: "OP001",
//             isoSize: "20GP",
//             fe: "F",
//             handlingInstructions: "Keep upright",
//             cargoType: "Electronics",
//             weightGroup: "Light",
//             cargoClass: "General",
//             temperature: null,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y01",
//             block: "B1",
//             bay: 1,
//             row: 1,
//             tier: 1,
//             area: "North",
//             notes: "Handle with care",
//         },
//         {
//             Vesselid: 102,
//             containerNumber: "CNSH002",
//             position: "A2",
//             operator: "OP002",
//             isoSize: "40HC",
//             fe: "E",
//             handlingInstructions: "Stack carefully",
//             cargoType: "Furniture",
//             weightGroup: "Heavy",
//             cargoClass: "General",
//             temperature: null,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y02",
//             block: "B2",
//             bay: 2,
//             row: 2,
//             tier: 2,
//             area: "South",
//             notes: "No special instructions",
//         },
//         {
//             Vesselid: 103,
//             containerNumber: "CNSH003",
//             position: "B1",
//             operator: "OP003",
//             isoSize: "20RF",
//             fe: "F",
//             handlingInstructions: "Temperature control",
//             cargoType: "Perishables",
//             weightGroup: "Medium",
//             cargoClass: "Refrigerated",
//             temperature: -5,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y03",
//             block: "B3",
//             bay: 3,
//             row: 3,
//             tier: 3,
//             area: "East",
//             notes: "Maintain -5°C",
//         },
//         {
//             Vesselid: 104,
//             containerNumber: "CNSH004",
//             position: "B2",
//             operator: "OP004",
//             isoSize: "40GP",
//             fe: "E",
//             handlingInstructions: "Fragile",
//             cargoType: "Glassware",
//             weightGroup: "Light",
//             cargoClass: "General",
//             temperature: null,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y04",
//             block: "B4",
//             bay: 4,
//             row: 4,
//             tier: 4,
//             area: "West",
//             notes: "Handle carefully",
//         },
//         {
//             Vesselid: 105,
//             containerNumber: "CNSH005",
//             position: "C1",
//             operator: "OP005",
//             isoSize: "20HC",
//             fe: "F",
//             handlingInstructions: "Do not double stack",
//             cargoType: "Machinery",
//             weightGroup: "Heavy",
//             cargoClass: "General",
//             temperature: null,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y05",
//             block: "B5",
//             bay: 5,
//             row: 5,
//             tier: 5,
//             area: "Central",
//             notes: "Special equipment needed",
//         },
//         {
//             Vesselid: 106,
//             containerNumber: "CNSH006",
//             position: "C2",
//             operator: "OP006",
//             isoSize: "40RF",
//             fe: "F",
//             handlingInstructions: "Temperature control",
//             cargoType: "Frozen Food",
//             weightGroup: "Medium",
//             cargoClass: "Refrigerated",
//             temperature: -18,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y06",
//             block: "B6",
//             bay: 6,
//             row: 6,
//             tier: 6,
//             area: "East",
//             notes: "Maintain -18°C",
//         },
//         {
//             Vesselid: 107,
//             containerNumber: "CNSH007",
//             position: "D1",
//             operator: "OP007",
//             isoSize: "20GP",
//             fe: "E",
//             handlingInstructions: "Stack at base",
//             cargoType: "Chemicals",
//             weightGroup: "Heavy",
//             cargoClass: "Hazardous",
//             temperature: null,
//             classCode: "5.1",
//             unno: "UN2014",
//             yardPosition: "Y07",
//             block: "B7",
//             bay: 7,
//             row: 7,
//             tier: 7,
//             area: "South",
//             notes: "Hazmat precautions",
//         },
//         {
//             Vesselid: 108,
//             containerNumber: "CNSH008",
//             position: "D2",
//             operator: "OP008",
//             isoSize: "40HC",
//             fe: "F",
//             handlingInstructions: "Fragile",
//             cargoType: "Electronics",
//             weightGroup: "Light",
//             cargoClass: "General",
//             temperature: null,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y08",
//             block: "B8",
//             bay: 8,
//             row: 8,
//             tier: 8,
//             area: "West",
//             notes: "Handle carefully",
//         },
//         {
//             Vesselid: 109,
//             containerNumber: "CNSH009",
//             position: "E1",
//             operator: "OP009",
//             isoSize: "20GP",
//             fe: "E",
//             handlingInstructions: "Stack on top",
//             cargoType: "Clothing",
//             weightGroup: "Medium",
//             cargoClass: "General",
//             temperature: null,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y09",
//             block: "B9",
//             bay: 9,
//             row: 9,
//             tier: 9,
//             area: "Central",
//             notes: "No special instructions",
//         },
//         {
//             Vesselid: 110,
//             containerNumber: "CNSH010",
//             position: "E2",
//             operator: "OP010",
//             isoSize: "40RF",
//             fe: "F",
//             handlingInstructions: "Temperature control",
//             cargoType: "Pharmaceuticals",
//             weightGroup: "Light",
//             cargoClass: "Refrigerated",
//             temperature: 2,
//             classCode: "N/A",
//             unno: "N/A",
//             yardPosition: "Y10",
//             block: "B10",
//             bay: 10,
//             row: 10,
//             tier: 10,
//             area: "North",
//             notes: "Maintain 2°C",
//         },
//     ]);
//     const columnDefs: ColDef[] = useMemo(
//         () => [
//             { field: "containerNumber", headerName: t("containerNumber"), editable: true, key: "containerNumber" },
//             { field: "position", headerName: t("position"), editable: true, key: "position" },
//             { field: "operator", headerName: t("operator"), editable: true, key: "operator" },
//             { field: "isoSize", headerName: t("isoSize"), editable: true, key: "isoSize" },
//             { field: "fe", headerName: t("fe"), editable: true, key: "fe" },
//             { field: "handlingInstructions", headerName: t("handlingInstructions"), editable: true, key: "handlingInstructions" },
//             { field: "cargoType", headerName: t("cargoType"), editable: true, key: "cargoType" },
//             { field: "weightGroup", headerName: t("weightGroup"), editable: true, key: "weightGroup" },
//             { field: "cargoClass", headerName: t("cargoClass"), editable: true, key: "cargoClass" },
//             { field: "temperature", headerName: t("temperature"), editable: true, key: "temperature" },
//             { field: "classCode", headerName: t("classCode"), editable: true, key: "classCode" },
//             { field: "unno", headerName: t("unno"), editable: true, key: "unno" },
//             { field: "yardPosition", headerName: t("yardPosition"), editable: true, key: "yardPosition" },
//             { field: "block", headerName: t("block"), editable: true, key: "block" },
//             { field: "bay", headerName: t("bay"), editable: true, key: "bay" },
//             { field: "row", headerName: t("row"), editable: true, key: "row" },
//             { field: "tier", headerName: t("tier"), editable: true, key: "tier" },
//             { field: "area", headerName: t("area"), editable: true, key: "area" },
//             { field: "notes", headerName: t("notes"), editable: true, key: "notes" },
//         ],
//         [t]
//     );

//     useEffect(() => {
//         if (gridRef.current?.api) {
//             gridRef.current?.api.refreshHeader(); // Refresh the grid header to reflect the language change
//         }
//     }, [t]);

//     // Select
//   const select = (title: string) => {
//     const isActive = activeButton === title;
//     const handleClick = () => {
//       setActiveButton(isActive ? null : title);
//     };

//     return (
//       <Col span={4}>
//         <Cbutton
//           style={{ width: "100%" }}
//           origin={{
//             bgcolor: "#E8F7FD",
//             border: isActive ? "1px solid #FF0000" : "1px solid #5DC9EF",
//             color: isActive ? "#FF0000" : "#5DC9EF",
//           }}
//           onClick={handleClick}
//         >
//           {title}
//         </Cbutton>
//       </Col>
//     );
//   };

//     return (
//         <Modal
//             onOk={handleOk}
//             onCancel={handleCancel}
//             footer={null}
//             width={800}
//         >
//             <Row style={{ marginTop: '30px' }} gutter={12}>
//                 <Col span={12}>
//                     <Cselect
//                         style={{ width: '100%', height: '36px' }}
//                         placeholder="VNHAP"
//                     />
//                 </Col>
//                 <Col span={6}>
//                     <Cselect
//                         style={{ width: '100%', height: '36px' }}
//                         placeholder="Area"
//                     />
//                 </Col>
//                 <Col span={6}>
//                     <Cselect
//                         style={{ width: '100%', height: '36px' }}
//                         placeholder="Position"
//                     />
//                 </Col>
//             </Row>

//             <Row style={{ marginTop: '12px' }} gutter={12}>
//                 <Col span={12}>
//                     <Row gutter={12}>
//                         {select('All')}
//                         {select('20')}
//                         {select('20H')}
//                         {select('40')}
//                         {select('40H')}
//                         {select('45')}
//                     </Row>
//                 </Col>
//                 <Col span={6}>
//                     <Cselect
//                         style={{ width: '100%', height: '36px' }}
//                         placeholder="Block"
//                     />
//                 </Col>
//                 <Col span={6}>
//                     <Cselect
//                         style={{ width: '100%', height: '36px' }}
//                         placeholder="Bay"
//                     />
//                 </Col>
//             </Row>

//             <div style={{ marginTop: '12px' }} className="">
//                 <AgGridComponent
//                     rowData={rowData}
//                     columnDefs={columnDefs}
//                     gridRef={gridRef}
//                     maxRowsVisible={5.4}
//                     columnFlex={0}
//                 />
//             </div>
//         </Modal>
//     );
// };

// export default VesselModal;