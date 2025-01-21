"use client";
import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Bar,
  BarChart,
  ResponsiveContainer,
} from "recharts";
export default function Page() {
  const [data, setData] = useState<
    { name: string; uv: number; pv: number; amt: number }[]
  >([]);

  React.useEffect(() => {
    // Hàm để chặn cuộn
    const preventScroll = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    // Thêm các sự kiện để chặn cuộn
    document.body.style.overflow = "hidden";
    window.addEventListener("scroll", preventScroll, { passive: false });
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });

    // Dọn dẹp khi component bị unmount
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("scroll", preventScroll);
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
    };
  }, []);

  useEffect(() => {
    const initialData = [
      { name: "Page A", uv: 4000, pv: 2400, amt: 2400 },
      { name: "Page B", uv: 3000, pv: 1398, amt: 2210 },
      { name: "Page C", uv: 2000, pv: 9800, amt: 2290 },
      { name: "Page D", uv: 2780, pv: 3908, amt: 2000 },
      { name: "Page E", uv: 1890, pv: 4800, amt: 2181 },
      { name: "Page F", uv: 2390, pv: 3800, amt: 2500 },
      { name: "Page G", uv: 3490, pv: 4300, amt: 2100 },
    ];
    setTimeout(() => setData(initialData), 100);
  }, []);
  return (
    <div className="container-rp">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "92%",
          gap: 45,
        }}
        className=""
      >
        {/* <ResponsiveContainer width="100%" height={300} style={{ opacity: 0.7 }}>
          <BarChart
            key={Math.random()}
            width={500}
            height={200}
            data={data}
            syncId="anyId"
            margin={{
              top: 10,
              right: 30,
              left: 0,
              bottom: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="uv"
              fill="#8884d8"
              isAnimationActive={true} // Kích hoạt hoạt ảnh
              animationBegin={0} // Thời gian bắt đầu hoạt ảnh (ms)
              animationDuration={2000} // Thời lượng hoạt ảnh (ms)
              animationEasing="ease" // Hiệu ứng easing
            />
          </BarChart>
        </ResponsiveContainer>

        <ResponsiveContainer width="100%" height={300} style={{ opacity: 0.7 }}>
          <LineChart
            key={Math.random()}
            width={500}
            height={200}
            data={data}
            syncId="anyId"
            margin={{
              top: 10,
              right: 30,
              left: 0,
              bottom: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="pv"
              stroke="#82ca9d"
              fill="#82ca9d"
              isAnimationActive={true} // Kích hoạt hoạt ảnh
              animationBegin={0} // Thời gian bắt đầu hoạt ảnh (ms)
              animationDuration={2000} // Thời lượng hoạt ảnh (ms)
              animationEasing="ease" // Hiệu ứng easing
            />
          </LineChart>
        </ResponsiveContainer>

        <ResponsiveContainer width="100%" height={300} style={{ opacity: 0.7 }}>
          <AreaChart
            key={Math.random()}
            width={500}
            height={200}
            data={data}
            syncId="anyId"
            margin={{
              top: 10,
              right: 30,
              left: 0,
              bottom: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="pv"
              stroke="#82ca9d"
              fill="#82ca9d"
              isAnimationActive={true} // Kích hoạt hoạt ảnh
              animationBegin={0} // Thời gian bắt đầu hoạt ảnh (ms)
              animationDuration={2000} // Thời lượng hoạt ảnh (ms)
              animationEasing="ease" // Hiệu ứng easing
            />
          </AreaChart>
        </ResponsiveContainer> */}
      </div>
      {/* Title */}
      <svg
        style={{ scale: 2, top: "46.5%", position: "absolute" }}
        viewBox="0 0 500 20"
      >
        <defs>
          <linearGradient id="gradient1" x1="0" x2="0" y1="0" y2="1">
            <stop offset="15%" stopColor="#264d90" />
            <stop offset="95%" stopColor="#1ccee5" />
          </linearGradient>
          <linearGradient id="gradient2" x1="0" x2="0" y1="0" y2="1">
            <stop offset="5%" stopColor="#264d90" />
            <stop offset="95%" stopColor="#1ccee5" />
          </linearGradient>
          <pattern
            id="wave1"
            x="0"
            y="0"
            width="120"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              id="wavePath1"
              d="M-40 9 Q-30 7 -20 9 T0 9 T20 9 T40 9 T60 9 T80 9 T100 9 T120 9 V20 H-40z"
              mask="url(#mask1)"
              fill="url(#gradient1)"
            />
          </pattern>
        </defs>
        <text
          textAnchor="middle"
          x="250"
          y="15"
          fontSize="17"
          fill="url(#wave1)"
          fontWeight={600}
          style={{
            textTransform: "uppercase",
            // textShadow: "4px 4px 0px #d5d5d5, 7px 7px 0px rgba(0, 0, 0, 0.2)",
          }}
        >
          Statistical Report
        </text>
        <text
          textAnchor="middle"
          x="250"
          y="15"
          style={{
            // textShadow: "4px 4px 0px #d5d5d5, 7px 7px 0px rgba(0, 0, 0, 0.2)",
            textTransform: "uppercase",
          }}
          fontSize="17"
          fill="url(#gradient2)"
          fillOpacity="0.9"
          fontWeight={600}
        >
          Statistical Report
        </text>
      </svg>
      {/* Wave */}
      <svg
        style={{
          scale: 2,
          position: "absolute",
          transform: "rotateX(-110deg)",
          top: "52%",
          left: 7,
        }}
        viewBox="0 0 500 20"
      >
        <defs>
          <linearGradient id="gradient3" x1="0" x2="0" y1="0" y2="1">
            <stop offset="5%" stopColor="#264d90" />
            <stop offset="95%" stopColor="#1ccee5" />
          </linearGradient>
          <pattern
            id="wave2"
            x="0"
            y="0"
            width="120"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              id="wavePath2"
              d="M-40 9 Q-30 7 -20 9 T0 9 T20 9 T40 9 T60 9 T80 9 T100 9 T120 9 V20 H-40z"
              mask="url(#mask2)"
              fill="url(#gradient3)"
            >
              <animateTransform
                attributeName="transform"
                begin="0s"
                dur="1.5s"
                type="translate"
                from="0,0"
                to="40,0"
                repeatCount="indefinite"
              />
            </path>
          </pattern>
        </defs>
        {/* <text
          textAnchor="middle"
          x="250"
          y="15"
          fontSize="17"
          fill="url(#wave2)"
          fillOpacity="0.2"
          fontWeight={600}
          style={{ textTransform: "uppercase" }}
        >
          Statistical Report
        </text>
        <text
          textAnchor="middle"
          x="250"
          y="15"
          fontSize="17"
          style={{ textTransform: "uppercase" }}
          fill="url(#gradient3)"
          fillOpacity="0.2"
          fontWeight={600}
        >
          Statistical Report
        </text> */}
      </svg>
    </div>
  );
}
