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
        <ResponsiveContainer width="100%" height={300} style={{ opacity: 0.7 }}>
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
        </ResponsiveContainer>
      </div>
      <div className="title">Statistical Report</div>
    </div>
  );
}
