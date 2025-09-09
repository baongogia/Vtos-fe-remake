// "use client";
// import { Button, Card, Col, Input, Modal, Row, Tag, Badge } from "antd";
// import { useTranslations } from "next-intl";
// import React, { useState } from "react";
// import "./index.scss";
// import { Equipment } from "@/model/so/truck/dtoTrucker";
// import { MdLocationOn, MdMoveToInbox, MdOutbox, MdAutorenew } from "react-icons/md";

// const equipmentList: Equipment[] = [
//   { EQU_NO: "CP1", MKR_NAME: "DK CP1" },
//   { EQU_NO: "CP10", MKR_NAME: "DK CP10" },
//   { EQU_NO: "CP2", MKR_NAME: "DK CP2" },
//   { EQU_NO: "CP3", MKR_NAME: "DK CP3" },
//   { EQU_NO: "CP4", MKR_NAME: "DK CP4" },
//   { EQU_NO: "CP6", MKR_NAME: "DK CP6" },
//   { EQU_NO: "CP7", MKR_NAME: "DK CP7" },
//   { EQU_NO: "CP8", MKR_NAME: "DK CP8" },
//   { EQU_NO: "CP9", MKR_NAME: "DK CP9" },
//   { EQU_NO: "T22", MKR_NAME: "DK T22" },
//   { EQU_NO: "T24", MKR_NAME: "DK T24" },
//   { EQU_NO: "TB3", MKR_NAME: "DK TB3" },
//   { EQU_NO: "TB4", MKR_NAME: "DK TB4" },
//   { EQU_NO: "TB5", MKR_NAME: "DK TB5" },
//   { EQU_NO: "TB7", MKR_NAME: "DK TB7" },
//   { EQU_NO: "TL1", MKR_NAME: "DK TL1" },
//   { EQU_NO: "TL2", MKR_NAME: "DK TL2" },
// ];

// export default function Trucker() {
//   const t = useTranslations("Trucker");
//   const mes = useTranslations("HandleNotion");
//   const [isTractorModalOpen, setIsTractorModalOpen] = useState(false);
//   const [selectedEquipment, setSelectedEquipment] = useState<string>(
//     t("selectEquipment")
//   );

//   // dữ liệu mẫu trước đó đã thay bằng danh sách render động phía dưới

//   const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(
//     null
//   );
//   const [searchEqu, setSearchEqu] = useState("");
//   const showModal = () => {
//     setIsTractorModalOpen(true);
//   };

//   const handleCheck = (equipment: Equipment) => {
//     setSelectedEquipmentId(equipment.EQU_NO);
//     setSelectedEquipment(equipment.MKR_NAME);
//     setIsTractorModalOpen(false);
//   };

//   const handleCancel = () => {
//     setIsTractorModalOpen(false);
//   };

//   const Pill: React.FC<{ color: string; label: string; value: string }> = ({
//     color,
//     label,
//     value,
//   }) => (
//     <div
//       style={{
//         display: "inline-flex",
//         alignItems: "center",
//         gap: 2,
//         background: color,
//         color: "#0f172a",
//         borderRadius: 12,
//         padding: "4px 10px",
//         fontWeight: 700,
//         boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
//       }}
//     >
//       <MdLocationOn style={{ opacity: 0.9 }} /> {label}: <span>{value}</span>
//     </div>
//   );
//   interface JobItem {
//     container: string;
//     job: string;
//     quayCrane: string;
//     yardCrane: string;
//     liftPosition: string;
//     dropPosition: string;
//     size?: 20 | 40;
//   }

//   const JobCard: React.FC<{ item: JobItem }> = ({ item }) => {
//     const is40 = item.size === 40;
//     const cardStyle = is40
//       ? { background: "linear-gradient(180deg, #fff4e5, #ffffff)", border: "1px solid #ffcc80" }
//       : { background: "linear-gradient(180deg, #e0f7fa, #ffffff)", border: "1px solid #80deea" };
//     return (
//       <Card size="small" className="job-card" style={{ margin: 0, ...cardStyle }} bodyStyle={{ padding: 6 }}>
//         <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2, lineHeight: 1.1 }}>
//           <div style={{ fontWeight: 800, fontSize: 19 }}>
//             {t("containerNo")}: {item.container}
//           </div>
//           <Tag color="geekblue" style={{ fontWeight: 700, margin: 0 }}>{item.job}</Tag>
//         </div>
//         <div style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
//           <div style={{ flex: 1, minWidth: 0 }}>
//             <div style={{ fontWeight: 700, lineHeight: 1.1 }}>
//               {t("quayCrane")}: <span style={{ fontWeight: 800 }}>{item.quayCrane || "---"}</span>
//             </div>
//             <div style={{ marginTop: 4 }}>
//               <Pill color="#fde68a" label={t("liPo")} value={item.liftPosition || "---"} />
//             </div>
//           </div>
//           <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
//             <div style={{ fontWeight: 700, lineHeight: 1.1 }}>
//               {t("yardCrane")}: <span style={{ fontWeight: 800 }}>{item.yardCrane || "---"}</span>
//             </div>
//             <div style={{ marginTop: 4, display: "flex", justifyContent: "flex-end" }}>
//               <Pill color="#bbf7d0" label={t("laPo")} value={item.dropPosition || "---"} />
//             </div>
//           </div>
//         </div>
//       </Card>
//     );
//   };

//   return (
//     <>
//       <div>
//         <Card className="truck-toolbar" bodyStyle={{ padding: 12 }}>
//           <div className="bar">
//             <Button className="equipment-btn" onClick={showModal}>
//               {selectedEquipment}
//             </Button>
//             <div className="actions">
//               <Button icon={<MdMoveToInbox />}>{t("import")}</Button>
//               <Button icon={<MdOutbox />}>{t("export")}</Button>
//               <Button icon={<MdAutorenew />}>{t("reHandling")}</Button>
//             </div>
//           </div>
//         </Card>

//         <Modal
//           title={
//             <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
//               <div style={{ fontWeight: 800 }}>{t("tractor")}</div>
//               {selectedEquipmentId && (
//                 <Badge color="#1677ff" text={selectedEquipment} style={{ marginLeft: 8 }} />
//               )}
//               <div style={{ marginLeft: "auto", width: 260 }}>
//                 <Input
//                   allowClear
//                   size="middle"
//                   placeholder={mes("search")}
//                   value={searchEqu}
//                   onChange={(e) => setSearchEqu(e.target.value)}
//                 />
//               </div>
//             </div>
//           }
//           open={isTractorModalOpen}
//           onCancel={handleCancel}
//           footer={null}
//           centered
//           closable
//           maskClosable
//           width={800}
//         >
//           <div className="equipment-grid">
//             {equipmentList
//               .filter(
//                 (e) =>
//                   !searchEqu ||
//                   e.EQU_NO.toLowerCase().includes(searchEqu.toLowerCase()) ||
//                   e.MKR_NAME.toLowerCase().includes(searchEqu.toLowerCase())
//               )
//               .map((equipment, idx) => {
//                 const active = selectedEquipmentId === equipment.EQU_NO;
//                 return (
//                   <button
//                     key={`${equipment.EQU_NO}-${idx}`}
//                     className={`equipment-item${active ? " active" : ""}`}
//                     onClick={() => handleCheck(equipment)}
//                   >
//                     <span className="equ-name">{equipment.MKR_NAME}</span>
//                     <span className="equ-code">{equipment.EQU_NO}</span>
//                   </button>
//                 );
//               })}
//           </div>
//         </Modal>
//       </div>

//       <div className="truck-full">
//         {/* 2 cont 20 chưa gán thiết bị (để trống thông tin) */}
//         <Row gutter={8} style={{ width: "100%" }}>
//           <Col span={12}>
//             <JobCard
//               item={{
//                 container: "---",
//                 job: "---",
//                 quayCrane: "---",
//                 yardCrane: "---",
//                 liftPosition: "---",
//                 dropPosition: "---",
//                 size: 20,
//               }}
//             />
//           </Col>
//           <Col span={12}>
//             <JobCard
//               item={{
//                 container: "---",
//                 job: "---",
//                 quayCrane: "---",
//                 yardCrane: "---",
//                 liftPosition: "---",
//                 dropPosition: "---",
//                 size: 20,
//               }}
//             />
//           </Col>
//         </Row>

//         {/* Dữ liệu mẫu nhiều hơn để bớt trống */}
//         {[
//           {
//             left: { container: "GMDU5534211", job: "DS", quayCrane: "QC01", yardCrane: "RTG01", liftPosition: "01-02-02", dropPosition: "B2-02-01-4", size: 20 as const },
//             right: { container: "MSCU1234567", job: "LD", quayCrane: "QC02", yardCrane: "RTG03", liftPosition: "02-03-01", dropPosition: "C1-03-02-2", size: 20 as const },
//           },
//           {
//             left: { container: "TGHU7654321", job: "DS", quayCrane: "QC03", yardCrane: "RTG02", liftPosition: "03-01-03", dropPosition: "A4-01-02-1", size: 20 as const },
//             right: { container: "CMAU9988776", job: "LD", quayCrane: "QC04", yardCrane: "RTG05", liftPosition: "04-02-04", dropPosition: "D3-04-03-3", size: 20 as const },
//           },
//         ].map((pair, idx) => (
//           <Row key={`r20-${idx}`} gutter={8} style={{ width: "100%" }}>
//             <Col span={12}>
//               <JobCard item={pair.left} />
//             </Col>
//             <Col span={12}>
//               <JobCard item={pair.right} />
//             </Col>
//           </Row>
//         ))}

//         {/* Hàng 40’: mỗi row 1 card full width */}
//         {[
//           { container: "TEMU1122334", job: "DS", quayCrane: "QC05", yardCrane: "RTG06", liftPosition: "05-05-05", dropPosition: "E2-05-01-2", size: 40 as const },
//           { container: "TRHU5566778", job: "LD", quayCrane: "QC06", yardCrane: "RTG07", liftPosition: "06-06-06", dropPosition: "F1-06-02-3", size: 40 as const },
//         ].map((item, idx) => (
//           <Row key={`r40-${idx}`} gutter={8} style={{ width: "100%" }}>
//             <Col span={24}>
//               <JobCard item={item} />
//             </Col>
//           </Row>
//         ))}
//       </div>
//     </>
//   )
// }
