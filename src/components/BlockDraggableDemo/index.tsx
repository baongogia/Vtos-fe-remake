// /* eslint-disable @typescript-eslint/no-explicit-any */
// import React, { useState, useRef } from "react";
// import { Button, Space, Card, Select, Switch, Row, Col } from "antd";
// import BlockDraggable from "@/app/yard/ke_hoach/hien_thi_toan_block/BlockDraggable";
// import { BlockData } from "@/model/yard/ke-hoach/blockdata";

// const { Option } = Select;

// const BlockDraggableDemo: React.FC = () => {
//   // Demo data
//   const [blocks] = useState<BlockData[]>([
//     {
//       id: "1",
//       block: "A",
//       x: 50,
//       y: 50,
//       mxbay: 3,
//       mxrow: 4,
//       mxtier: 6,
//     },
//     {
//       id: "2",
//       block: "B",
//       x: 250,
//       y: 50,
//       mxbay: 4,
//       mxrow: 5,
//       mxtier: 8,
//     },
//     {
//       id: "3",
//       block: "C",
//       x: 50,
//       y: 200,
//       mxbay: 2,
//       mxrow: 3,
//       mxtier: 4,
//     },
//   ]);

//   // Animation settings
//   const [slideDirection, setSlideDirection] = useState<
//     "left" | "right" | "up" | "down"
//   >("left");
//   const [slideSpeed, setSlideSpeed] = useState<"fast" | "normal" | "slow">(
//     "normal"
//   );
//   const [enableSlideAnimation, setEnableSlideAnimation] = useState(true);
//   const [isDraggable, setIsDraggable] = useState(true);

//   // Block states
//   const [loadedBlocks, setLoadedBlocks] = useState<Record<string, boolean>>({});
//   const [loadedBays] = useState<Record<string, Record<string, boolean>>>({});

//   // Refs and handlers
//   const tempBlockPosition = useRef<Record<string, { x: number; y: number }>>(
//     {}
//   );

//   const handleDragStart = (blockId: string) => () => {
//     console.log(`Drag started for block: ${blockId}`);
//   };

//   const handleDragEnd = () => {
//     console.log("Drag ended");
//     // Update actual positions from temp positions if needed
//   };

//   const toggleBlock = (blockId: string) => {
//     setLoadedBlocks((prev) => ({
//       ...prev,
//       [blockId]: !prev[blockId],
//     }));
//   };

//   const showAllBlocks = () => {
//     const newState: Record<string, boolean> = {};
//     blocks.forEach((block) => {
//       newState[block.id] = true;
//     });
//     setLoadedBlocks(newState);
//   };

//   const hideAllBlocks = () => {
//     setLoadedBlocks({});
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <Card title="🎯 Demo BlockDraggable với Slide Animation - Giống SearchContainer">
//         <Row gutter={16}>
//           <Col span={12}>
//             <Space direction="vertical" style={{ width: "100%" }}>
//               <div>
//                 <label>Slide Direction: </label>
//                 <Select
//                   value={slideDirection}
//                   onChange={setSlideDirection}
//                   style={{ width: 120, marginLeft: 8 }}
//                 >
//                   <Option value="left">Left (SearchContainer)</Option>
//                   <Option value="right">Right</Option>
//                   <Option value="up">Up</Option>
//                   <Option value="down">Down</Option>
//                 </Select>
//               </div>

//               <div>
//                 <label>Animation Speed: </label>
//                 <Select
//                   value={slideSpeed}
//                   onChange={setSlideSpeed}
//                   style={{ width: 120, marginLeft: 8 }}
//                 >
//                   <Option value="fast">Fast (0.2s)</Option>
//                   <Option value="normal">Normal (0.3s)</Option>
//                   <Option value="slow">Slow (0.5s)</Option>
//                 </Select>
//               </div>

//               <div>
//                 <label>Enable Slide: </label>
//                 <Switch
//                   checked={enableSlideAnimation}
//                   onChange={setEnableSlideAnimation}
//                   style={{ marginLeft: 8 }}
//                 />
//               </div>

//               <div>
//                 <label>Draggable: </label>
//                 <Switch
//                   checked={isDraggable}
//                   onChange={setIsDraggable}
//                   style={{ marginLeft: 8 }}
//                 />
//               </div>
//             </Space>
//           </Col>

//           <Col span={12}>
//             <Space wrap>
//               <Button type="primary" onClick={showAllBlocks}>
//                 Show All Blocks
//               </Button>
//               <Button onClick={hideAllBlocks}>Hide All Blocks</Button>
//               {blocks.map((block) => (
//                 <Button
//                   key={block.id}
//                   type={loadedBlocks[block.id] ? "default" : "dashed"}
//                   onClick={() => toggleBlock(block.id)}
//                 >
//                   Toggle Block {block.block}
//                 </Button>
//               ))}
//             </Space>
//           </Col>
//         </Row>
//       </Card>

//       {/* Demo Container */}
//       <div
//         style={{
//           position: "relative",
//           height: "400px",
//           border: "2px dashed #ccc",
//           marginTop: "20px",
//           overflow: "hidden",
//         }}
//       >
//         <div style={{ padding: "10px", background: "#f5f5f5" }}>
//           <strong>
//             Demo Area - Kéo thả các blocks (với slide animation giống
//             SearchContainer)
//           </strong>
//         </div>

//         {blocks.map((block, index) => (
//           <BlockDraggable
//             key={block.id}
//             block={block}
//             index={index}
//             isDraggable={isDraggable}
//             loadedBlocks={loadedBlocks}
//             loadedBays={loadedBays}
//             tempBlockPosition={tempBlockPosition}
//             handleDragStart={handleDragStart}
//             handleDragEnd={handleDragEnd}
//             setSelectedBlock={() => {}}
//             setSelectedBay={() => {}}
//             setViewMode={() => {}}
//             allCellColors={{}}
//             combinedData={[]}
//             sizeSmall={10}
//             viewMode="blocks"
//             radioFilter=""
//           />
//         ))}
//       </div>

//       {/* Usage Guide */}
//       <Card title="📖 Hướng dẫn sử dụng" style={{ marginTop: "20px" }}>
//         <pre
//           style={{
//             background: "#f5f5f5",
//             padding: "15px",
//             borderRadius: "5px",
//           }}
//         >
//           {`// Import BlockDraggable
// import BlockDraggable from "@/app/yard/ke_hoach/hien_thi_toan_block/BlockDraggable";

// // Sử dụng với slide animation
// <BlockDraggable
//   // ... các props khác
//   slideDirection="left"        // 'left' | 'right' | 'up' | 'down'
//   slideSpeed="normal"          // 'fast' | 'normal' | 'slow'
//   enableSlideAnimation={true}  // true | false
// />

// // Các hiệu ứng slide:
// // - left: translateX(-100%) → 0 → translateX(-150%) [giống SearchContainer]
// // - right: translateX(100%) → 0 → translateX(150%)
// // - up: translateY(100%) → 0 → translateY(-150%)
// // - down: translateY(-100%) → 0 → translateY(150%)

// // Tốc độ:
// // - fast: 0.2s
// // - normal: 0.3s (giống SearchContainer)
// // - slow: 0.5s
// `}
//         </pre>
//       </Card>
//     </div>
//   );
// };

// export default BlockDraggableDemo;
