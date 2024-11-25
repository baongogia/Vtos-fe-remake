"use client";
import Link from "next/link";
import React from "react";

import { GiBus, GiShipWheel, GiTruck, GiCarWheel } from "react-icons/gi"; // Đảm bảo cài đặt react-icons
import {
  PieChartOutlined,
  DesktopOutlined,
  UserOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { FiInfo } from "react-icons/fi";
import { createCategoriesData } from "@/utils/client/createCategoriesData";
import BayDetail from "../ke_hoach/ke_hoach_xep_container/BayDetail";
// JSON data mẫu với nhiều phân hệ cho 'ship', 'OM', 'YAD', và 'CT'
const jsonData = {
  permission: [
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/thiet_lap_quy_luat",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/dinh_dang/thong_tin_so_do",
      scope: ["view", "update", "create", "delete"],
    },

    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/dinh_dang/thiet_ke_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/dinh_dang/trong_luong_toi_da",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/dinh_dang/in_so_do_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/thong_tin_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/ke_hoach_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/ke_hoach_do_container",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/ke_hoach_xep_container",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/thong_ke_ke_hoach_xep_do",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/gan_cau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/cap_nhat_danh_sach_container_xuat_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/in_ke_hoach",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "ship/ke_hoach/CMC",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "OM/dinh_dang/thietketau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "YAD/dinh_dang/thietketau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "CT/dinh_dang/thietketau",
      scope: ["view", "update", "create", "delete"],
    },
    // Các phân hệ khác có thể tiếp tục thêm ở đây...
  ],
};

// Danh sách các mục với icon và title thay thế
const menuMapping = {
  thiet_lap_quy_luat: { icon: <GiShipWheel />, title: "Thiết Lập Quy Luật" },
  thong_tin_so_do: { icon: <GiBus />, title: "Thông tin sơ đồ" },
  thiet_ke_tau: { icon: <GiShipWheel />, title: "Thiết kế tàu" },
  trong_luong_toi_da: { icon: <GiBus />, title: "Trọng lượng tối đa" },
  in_so_do_tau: { icon: <GiBus />, title: "In sơ đồ tàu" },
  ke_hoach_tau: { icon: <GiTruck />, title: "Kế hoạch tàu" },
  ke_hoach_do_container: {
    icon: <GiCarWheel />,
    title: "Kế hoạch dỡ container",
  },
  ke_hoach_xep_container: {
    icon: <GiBus />,
    title: "Kế hoạch xếp container",
  },
  thong_ke_ke_hoach_xep_do: {
    icon: <GiBus />,
    title: "Thống kê kế hoạch xếp dỡ",
  },
  gan_cau: { icon: <GiBus />, title: "Gán cẩu" },
  in_ke_hoach: { icon: <GiBus />, title: "In kế hoạch" },
  cap_nhat_danh_sach_container_xuat_tau: {
    icon: <GiBus />,
    title: "Cập nhật danh sách container xuất tàu",
  },
  CMC: {
    icon: <GiBus />,
    title: "CMC",
  },
};

// Đối tượng gộp chứa cả tiêu đề tiếng Việt và icon
const groupMapping = {
  thiet_lap_quy_luat: {
    title: "Thiết Lập Quy Luật",
    icon: <DesktopOutlined />,
    order: 1, // Vị trí thứ 1
  },
  dinh_dang: {
    title: "Định Dạng",
    icon: <UserOutlined />,
    order: 2, // Vị trí thứ 2
  },
  thong_tin_tau: {
    title: "Thông Tin Tàu",
    icon: <FiInfo />,
    order: 3, // Vị trí thứ 3
  },
  ke_hoach: {
    title: "Kế Hoạch",
    icon: <TeamOutlined />,
    order: 4, // Vị trí thứ 4
  },
  pre_planning: {
    title: "Tiền Kế Hoạch",
    icon: <PieChartOutlined />,
    order: 5, // Vị trí thứ 5
  },
};

// Example usage
const ShipPermissionsPage = () => {
  const { categoriesData, moduleData } = createCategoriesData(
    jsonData,
    groupMapping,
    menuMapping,
    "ship"
  );
  console.log("Model", moduleData);
  console.log(categoriesData);

  return (
    <div>
      <BayDetail selectedBay="01"/>
      <h1>Ship Permissions</h1>
      {Object.keys(categoriesData).map((groupKey) => (
        <div key={groupKey}>
          <h2>{moduleData[groupKey].title}</h2>
          {categoriesData[groupKey].map((category, index) => (
            <h1 key={index}>
              <Link
                href={category.link}
                style={{ display: "flex", alignItems: "center" }}
              >
                <div className="icon">{category.icon}</div>
                <span style={{ marginLeft: "8px" }}>{category.title}</span>
              </Link>
            </h1>
          ))}
        </div>
      ))}
    </div>
  );
};

export default ShipPermissionsPage;
