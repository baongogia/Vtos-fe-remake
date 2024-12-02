import React from "react";
interface TotalProps {
  shipKey: string;
}
const Total: React.FC<TotalProps> = ({ shipKey }) => {
  console.log(shipKey);

  return <div>Total</div>;
};

export default Total;
