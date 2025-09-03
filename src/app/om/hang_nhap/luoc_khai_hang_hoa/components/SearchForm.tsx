// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React from "react";
// import { Button, Col, Form, Row } from "antd";
// import { AiOutlineLoading3Quarters } from "react-icons/ai";
// import CportFpodSelect from "@/components/basicUI/CapiSelect/PortFpodSelect";
// import CInputLabel from "@/components/basicUI/CInputLabel";
// import InputShip from "@/components/chooseShip";

// interface FormValues {
//   shipKey: string;
//   blNo?: string;
//   fpod?: string;
// }

// interface SearchFormProps {
//   t: (key: string) => string;
//   form: any;
//   onFinish: (values: FormValues) => void;
//   onSelectShip: (selectedShip: any) => void;
// }

// const SearchForm: React.FC<SearchFormProps> = ({
//   t,
//   form,
//   onFinish,
//   onSelectShip,
// }) => {
//   return (
//     <div className="">
//       <Form form={form} onFinish={onFinish}>
//         <Row gutter={[12, 16]}>
//           <Col
//             className="gutter-row"
//             xs={12}
//             sm={12}
//             md={12}
//             lg={5}
//             style={{ marginBottom: "8px" }}
//           >
//             <InputShip
//               style={{ width: "100%", height: 36 }}
//               onSelectShip={onSelectShip}
//             />
//           </Col>
//           <Col
//             className="gutter-row"
//             xs={12}
//             sm={12}
//             md={12}
//             lg={5}
//             style={{ marginBottom: "8px" }}
//           >
//             <Form.Item style={{ height: 0 }} name="blNo">
//               <CInputLabel
//                 style={{ width: "100%", height: 36 }}
//                 label={`${t("blNumber")}`}
//               />
//             </Form.Item>
//           </Col>
//           <Col
//             className="gutter-row"
//             xs={12}
//             sm={12}
//             md={12}
//             lg={5}
//             style={{ marginBottom: "8px" }}
//           >
//             <Form.Item style={{ height: 0 }} name="fpod">
//               <CportFpodSelect
//                 style={{ width: "100%", height: 36 }}
//                 label={`${t("fpod")}`}
//               />
//             </Form.Item>
//           </Col>
//           <Col
//             style={{
//               display: "flex",
//               justifyContent: "flex-end",
//               alignItems: "center",
//             }}
//             xs={12}
//             sm={12}
//             md={12}
//             lg={9}
//           >
//             <Button
//               className="btn-query"
//               htmlType="submit"
//               type="default"
//               style={{
//                 width: 120,
//                 padding: "17px",
//                 border: "1px solid #EFB008",
//                 borderRadius: "4px",
//                 fontWeight: "bold",
//                 backgroundColor: "white",
//                 color: "#EFB008",
//                 whiteSpace: "nowrap",
//                 flexShrink: 0,
//                 overflow: "hidden",
//               }}
//             >
//               <AiOutlineLoading3Quarters size={20} /> {t("truyvan")}
//             </Button>
//           </Col>
//         </Row>
//       </Form>
//     </div>
//   );
// };

// export default SearchForm;
