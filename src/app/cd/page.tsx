"use client";
import React, { useState, useEffect } from "react";

function Page() {
  const [filterElements, setFilterElements] = useState([
    {
      id: "element0",
      colorMatrixValues: `0 0 0 0 0.968627451
                          0 0 0 0 0.8980392157
                          0 0 0 0 0.7176470588
                          1 0 0 0 0`,
    },
    {
      id: "element1",
      colorMatrixValues: `0 0 0 0 0.9058823529
                          0 0 0 0 0.662745098
                          0 0 0 0 0.4274509804
                          0 1 0 0 0`,
      blur: 1,
      offset: -30,
    },
    {
      id: "element2",
      colorMatrixValues: `0 0 0 0 0.8705882353
                          0 0 0 0 0.4196078431
                          0 0 0 0 0.2039215686
                          0 1 0 0 0`,
      blur: 2,
      offset: -60,
    },
    {
      id: "element3",
      colorMatrixValues: `0 0 0 0 0.8509803922
                          0 0 0 0 0.2941176471
                          0 0 0 0 0.1450980392
                          0 1 0 0 0`,
      blur: 3,
      offset: -90,
    },
    {
      id: "element4",
      colorMatrixValues: `0 0 0 0 0.5294117647
                          0 0 0 0 0.7333333333
                          0 0 0 0 0.6470588235
                          -1 -1 3 0 0`,
      blur: 1,
      offset: 30,
    },
    {
      id: "element5",
      colorMatrixValues: `0 0 0 0 0.1960784314
                          0 0 0 0 0.5411764706
                          0 0 0 0 0.5803921569
                          -1 -1 3 0 0`,
      blur: 2,
      offset: 60,
    },
    {
      id: "element6",
      colorMatrixValues: `0 0 0 0 0.1098039216
                          0 0 0 0 0.3333333333
                          0 0 0 0 0.4470588235
                          -1 -1 3 0 0`,
      blur: 3,
      offset: 90,
    },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setFilterElements((prev) => {
        const [first, ...rest] = prev;
        return [...rest, first];
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "92vh",
        background: `linear-gradient(
          135deg,
          rgba(255, 255, 255, 0.1),
          rgba(0, 212, 254, 0.01)
        )`,
      }}
    >
      <div className="title">Change data</div>

      <svg width="0" height="0" style={{ position: "fixed" }}>
        <filter
          id="split"
          colorInterpolationFilters="sRGB"
          x="0"
          y="0"
          width="500%"
          height="500%"
        >
          {filterElements.map((element, index) => (
            <React.Fragment key={element.id}>
              <feColorMatrix
                values={element.colorMatrixValues}
                in="SourceGraphic"
              />
              <feGaussianBlur stdDeviation={element.blur} />
              <feOffset dy={element.offset} result={`result-${index}`} />
            </React.Fragment>
          ))}

          {filterElements.map((_, index) => (
            <feBlend key={index} in={`result-${index}`} />
          ))}
        </filter>
      </svg>
    </div>
  );
}

export default Page;
