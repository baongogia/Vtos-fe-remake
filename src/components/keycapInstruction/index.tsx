// import React, { useState } from 'react';
// import "./index.scss";
// import Image from 'next/image';


// const KeyInstruction: React.FC<> = () => {
//   const [isVisible, setIsVisible] = useState(false);

//   const handleMouseEnter = () => {
//     setIsVisible(true);
//   };

//   const handleMouseLeave = () => {
//     setIsVisible(false);
//   };

//   return (
//     <div
//       className="keyInstruction-container"
//       onMouseEnter={handleMouseEnter}
//       onMouseLeave={handleMouseLeave}
//     >
//       {children}
//       {isVisible && (
//         <div className="tooltip-content">
//           <div style={{width: "100%"}}>
//             <div style={{width: "50%", display: "flex", flexDirection: "column"}}>
//                 <div>
//                 <Image
//                     src="/assets/image/action/Profile.bmp"
//                     width={34}
//                     height={34}
//                     alt="Key Document"
//                 />
//                 </div>
//             </div>
//             <div style={{width: "50%"}}>

//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default KeyInstruction;
