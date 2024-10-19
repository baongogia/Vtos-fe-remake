import React, { useEffect, useState } from "react";
import { Button, Layout, Menu } from "antd";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PieChartOutlined,
  DesktopOutlined,
  UserOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import Image from "next/image";
import SiderComponents from "@/components/(siderComponets)/sider";
import { GiBus, GiCarWheel, GiTruck } from "react-icons/gi";
import "@/components/layout/index.scss";
import Link from "next/link";
import { FiInfo } from "react-icons/fi";
const { Sider } = Layout;
const categoriesData = {
  "1": [
    {
      icon: <GiTruck />,
      title: "Thiết Lập Quy Luật",
      link: "/ship/he_thong/thiet_lap_quy_luat",
    },
  ],
  "2": [
    {
      icon: <GiTruck />,
      title: "Định nghĩa tàu",
      link: "/ship/dinh_dang/dinh_nghia_tau",
    },
    {
      icon: <GiBus />,
      title: "Thông tin sơ đồ",
      link: "/ship/dinh_dang/thong_tin_so_do",
    },
    {
      icon: <GiBus />,
      title: "Thiết kế tàu",
      link: "/ship/dinh_dang/thiet_ke_tau",
    },
    {
      icon: <GiBus />,
      title: "Trọng lượng tối đa",
      link: "/ship/dinh_dang/trong_luong_toi_da",
    },
    {
      icon: <GiBus />,
      title: "In sơ đồ tàu",
      link: "/ship/dinh_dang/in_so_do_tau",
    },
  ],
  "3": [
    {
      icon: <GiTruck />,
      title: "Kế hoạch tàu",
      link: "/ship/ke_hoach/ke_hoach_tau",
    },
    {
      icon: <GiCarWheel />,
      title: "Kế hoạch dỡ container",
      link: "/ship/ke_hoach/ke_hoach_do_container",
    },
    {
      icon: <GiBus />,
      title: "Kế hoạch xếp container",
      link: "/ship/ke_hoach/ke_hoach_xep_container",
    },
    {
      icon: <GiBus />,
      title: "Danh sách container xuất tàu",
      link: "/ship/ke_hoach/danh_sach_container_xuat_tau",
    },
    {
      icon: <GiBus />,
      title: "Giám sát bãi",
      link: "/ship/ke_hoach/giam_sat_bai",
    },
    {
      icon: <GiBus />,
      title: "Thống kê kế hoạch xếp dỡ",
      link: "/ship/ke-hoach/thong_ke_ke_hoach_xep_do",
    },
    {
      icon: <GiBus />,
      title: "Gán cẩu",
      link: "/ship/ke_hoach/gan_cau",
    },
    {
      icon: <GiBus />,
      title: "Cập nhật danh sách container xuất tàu",
      link: "/ship/ke_hoach/cap_nhat_danh_sach_container_xuat_tau",
    },
    {
      icon: <GiBus />,
      title: "In kế hoạch",
      link: "/ship/ke_hoach/in_ke_hoach",
    },
    {
      icon: <GiBus />,
      title: "CMC",
      link: "/ship/ke_hoach/CMC",
    },
    {
      icon: <GiBus />,
      title: "Out Bound Prelan",
      link: "/ship/ke_hoach/out_bound_preplan",
    },
  ],
  "4": [
    { icon: <GiTruck />, title: "Pre-Plan 1", link: "/ship/pre-plan-1" },
    { icon: <GiCarWheel />, title: "Pre-Plan 2", link: "/ship/pre-plan-2" },
    { icon: <GiBus />, title: "Pre-Plan 3", link: "/ship/pre-plan-3" },
  ],
};

const moduleData = {
  "1": {
    title: "Hệ Thống",
    icon: <PieChartOutlined />,
    link: null,
  },
  "2": {
    title: "Định Dạng",
    icon: <DesktopOutlined />,
    link: null,
  },
  "3": {
    title: "Kế Hoạch",
    icon: <UserOutlined />,
    link: null,
  },
  "4": {
    title: "Pre-Planning",
    icon: <TeamOutlined />,
    link: null,
  },
  "5": {
    title: "Thông tin tàu",
    icon: <FiInfo />,
    link: "/ship/thong_tin_tau",
  },
};

const SiderMain = ({
  collapsed,
  setCollapsed,
  clearShipInfo,
}: {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  clearShipInfo: () => void;
}) => {
  const [selectedMenuItem, setSelectedMenuItem] = useState<string>(
    () => localStorage.getItem("selectedMenuItem") || "1"
  );
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("selectedMenuItem", selectedMenuItem);
  }, [selectedMenuItem]);

  const handleMouseEnter = (key: string) => {
    setHoveredItem(key);
  };

  const handleMouseLeave = () => {
    setHoveredItem(null);
  };
  const handleClick = (key: string) => {
    setSelectedMenuItem(key); // Cập nhật selectedMenuItem khi click
    // localStorage.removeItem(`activeIndex_${key}`); // Xóa activeIndex liên quan
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("activeIndex_")) {
        localStorage.removeItem(key);
      }
    });
    localStorage.setItem(`activeIndex_${key}`, "0");
    clearShipInfo(); // Xóa thông tin tàu hiện tại
  };
  const handleCategoryClick = (key: string) => {
    setSelectedMenuItem(key); // Cập nhật selectedMenuItem khi click
    // localStorage.removeItem(`activeIndex_${key}`);
    // Xóa activeIndex liên quan
    clearShipInfo(); // Xóa thông tin tàu hiện tại
  };
  return (
    <div>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className={!collapsed ? "sider" : "siderMain"}
        style={{
          background: "#fff",
          textAlign: "center",
          minWidth: `${collapsed ? "71px" : "250px !important"}`,
          height: "100vh",
          position: "relative", // Quan trọng cho layout
          zIndex: "1000",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "relative", // Để đảm bảo SiderComponents không bị ngắt kết nối
          }}
          onMouseLeave={handleMouseLeave} // Xử lý khi rời khỏi toàn bộ khu vực
        >
          <div>
            <div className="logo-layout">
              <div
                style={{
                  textAlign: "right",
                  flexGrow: "1",
                  paddingRight: `${!collapsed ? "20px" : ""}`,
                }}
              >
                <Image
                  src="https://cehsoft.com/wp-content/uploads/2024/09/logo-cehsoft-300x87.png"
                  width={110}
                  height={35.24}
                  alt="CEHSOFT Logo"
                  style={{ display: `${collapsed ? "none" : ""}` }}
                />
              </div>
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: "16px",
                  width: 64,
                  height: 64,
                  padding: "10px 0px ",
                }}
              />
            </div>
            <Menu
              theme="light"
              style={{ width: `${collapsed ? "71px" : "249px"}` }}
              defaultSelectedKeys={["1"]}
              selectedKeys={[selectedMenuItem]}
              mode="inline"
            >
              {Object.keys(moduleData).map((key) => (
                <Menu.Item
                  title={false}
                  key={key}
                  icon={moduleData[key].icon}
                  onMouseEnter={() => {
                    moduleData[key].link === null ? handleMouseEnter(key) : "";
                  }}
                >
                  <Link
                    href={
                      categoriesData[key]?.[0]?.link || moduleData[key].link
                    }
                    onClick={() => handleClick(key)}
                  >
                    <p>{moduleData[key].title}</p>
                  </Link>
                </Menu.Item>
              ))}
            </Menu>
          </div>
        </div>
      </Sider>
      {hoveredItem && (
        <div
          className={`sider-submenu ${hoveredItem ? "slide-in" : "slide-out"}`}
          style={{
            display: collapsed ? "block" : "none",
            borderRadius: "0px 12px 12px 0px",
          }}
          onMouseEnter={() => setHoveredItem(hoveredItem)} // Giữ trạng thái khi hover vào SiderComponents
          onMouseLeave={handleMouseLeave} // Đặt lại trạng thái khi rời khỏi
        >
          <SiderComponents
            categories={categoriesData[hoveredItem]}
            titleIcon={moduleData[hoveredItem]?.icon}
            titleText={moduleData[hoveredItem]?.title}
            selectedMenuItem={hoveredItem}
            onCategoryClick={handleCategoryClick} // Truyền hàm xuống
          />
        </div>
      )}
    </div>
  );
};

export default SiderMain;
