import React from "react";
interface DetailProps {
  shipKey: string;
}
const Detail: React.FC<DetailProps> = ({ shipKey }) => {
  console.log(shipKey);

  return <div>Detail</div>;
};

export default Detail;
