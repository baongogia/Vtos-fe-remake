import React from "react";
import { Skeleton } from "antd";

const ContainerGridSkeleton: React.FC = () => {
  return (
    <div style={{ padding: "16px" }}>
      {/* Search input skeleton */}
      <div
        style={{
          marginBottom: "16px",
          display: "flex",
          gap: "8px",
          alignItems: "center",
        }}
      >
        <Skeleton.Input active size="default" style={{ width: "300px" }} />
        <Skeleton.Button active size="default" />
      </div>

      {/* Table header skeleton */}
      <div
        style={{
          marginBottom: "8px",
          display: "flex",
          gap: "8px",
          padding: "8px",
          backgroundColor: "#f5f5f5",
          borderRadius: "4px",
        }}
      >
        <Skeleton.Input active size="small" style={{ width: "40px" }} />
        <Skeleton.Input active size="small" style={{ width: "150px" }} />
        <Skeleton.Input active size="small" style={{ width: "100px" }} />
        <Skeleton.Input active size="small" style={{ width: "100px" }} />
        <Skeleton.Input active size="small" style={{ width: "120px" }} />
        <Skeleton.Input active size="small" style={{ width: "150px" }} />
        <Skeleton.Input active size="small" style={{ width: "120px" }} />
      </div>

      {/* Table rows skeleton */}
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          style={{
            marginBottom: "4px",
            display: "flex",
            gap: "8px",
            padding: "8px",
            alignItems: "center",
          }}
        >
          <Skeleton.Avatar active size="small" shape="square" />
          <Skeleton.Input active size="small" style={{ width: "150px" }} />
          <Skeleton.Input active size="small" style={{ width: "100px" }} />
          <Skeleton.Input active size="small" style={{ width: "100px" }} />
          <Skeleton.Input active size="small" style={{ width: "120px" }} />
          <Skeleton.Input active size="small" style={{ width: "150px" }} />
          <Skeleton.Input active size="small" style={{ width: "120px" }} />
        </div>
      ))}

      {/* Pagination skeleton */}
      <div
        style={{
          marginTop: "16px",
          display: "flex",
          justifyContent: "center",
          gap: "8px",
        }}
      >
        <Skeleton.Button active size="small" />
        <Skeleton.Button active size="small" />
        <Skeleton.Button active size="small" />
      </div>
    </div>
  );
};

export default ContainerGridSkeleton;
