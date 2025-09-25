"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
import {
  AiOutlineLock,
  AiOutlineSetting,
  AiOutlineUser,
  AiOutlineUsergroupAdd,
} from "react-icons/ai";
import { useTranslations } from "next-intl";
import { PiStackLight } from "react-icons/pi";
import { BsBookmark, BsCodeSlash, BsSendArrowUp } from "react-icons/bs";
import {
  MdAccessTime,
  MdAttachMoney,
  MdMiscellaneousServices,
  MdOutlineBookOnline,
  MdOutlineMap,
  MdOutlineMiscellaneousServices,
  MdOutlinePower,
  MdOutlineStraighten,
  MdPayment,
  MdOutlineAssignment,
  MdOutlineInventory,
  MdOutlineInventory2,
  MdOutlineSearch,
  MdOutlineUpdate,
  MdOutlineEditNote,
} from "react-icons/md";
import { LiaFileInvoiceDollarSolid } from "react-icons/lia";
import { FaFileSignature, FaTools } from "react-icons/fa";
import { CiUser } from "react-icons/ci";

interface GroupMapping {
  [key: string]: {
    title: string;
    icon: JSX.Element;
    order: number;
  };
}
interface MenuMapping {
  [key: string]: {
    icon: JSX.Element;
    title: string;
    group?: string;
    link?: string;
  };
}

export default function SiderBilling() {
  const [openMenu, setOpenMenu] = useState(false);
  useEffect(() => {
    const handleBodyClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".menu-container")) {
        setOpenMenu(false);
      }
    };
    document.body.addEventListener("click", handleBodyClick);
    return () => {
      document.body.removeEventListener("click", handleBodyClick);
    };
  }, []);
  const handleToggleMenu = (event: React.MouseEvent) => {
    event.stopPropagation();
    setOpenMenu((prev) => !prev);
  };
  const t = useTranslations("SiderBilling");

  const menuMapping: MenuMapping = {
    lenh_giao_cont_hang: {
      icon: <AiOutlineUser />,
      title: t("lenh_giao_cont_hang"),
    },
    lenh_ha_cont_hang: {
      icon: <AiOutlineUsergroupAdd />,
      title: t("lenh_ha_cont_hang"),
    },
    lenh_ha_cont_rong: {
      icon: <AiOutlineLock />,
      title: t("lenh_ha_cont_rong"),
    },
    lenh_giao_cont_rong: {
      icon: <AiOutlineSetting />,
      title: t("lenh_giao_cont_rong"),
    },
    lenh_dich_vu: {
      icon: <MdOutlineAssignment />,
      title: t("lenh_dich_vu"),
    },
    lenh_dong_hang_container: {
      icon: <MdOutlineInventory />,
      title: t("lenh_dong_hang_container"),
    },
    lenh_rut_hang_container: {
      icon: <MdOutlineInventory2 />,
      title: t("lenh_rut_hang_container"),
    },
    truy_van_thong_tin_lenh: {
      icon: <MdOutlineSearch />,
      title: t("truy_van_thong_tin_lenh"),
    },
    gia_han_lenh: {
      icon: <MdOutlineUpdate />,
      title: t("gia_han_lenh"),
    },
    cap_nhat_thong_tin_lenh: {
      icon: <MdOutlineEditNote />,
      title: t("cap_nhat_thong_tin_lenh"),
    },
    cau_hinh_dich_vu_dinh_kem: {
      icon: <MdMiscellaneousServices />,
      title: t("cau_hinh_dich_vu_dinh_kem"),
    },
    dang_ky_booking: {
      icon: <MdOutlineBookOnline />,
      title: t("dang_ky_booking"),
    },
    ma_bieu_cuoc: {
      icon: <BsCodeSlash />,
      title: t("ma_bieu_cuoc"),
    },
    mau_bieu_cuoc: {
      icon: <BsBookmark />,
      title: t("mau_bieu_cuoc"),
    },
    bieu_cuoc_chuan: {
      icon: <MdOutlineMap />,
      title: t("bieu_cuoc_chuan"),
    },
    don_vi_tinh: {
      icon: <MdOutlineStraighten />,
      title: t("don_vi_tinh"),
    },
    dich_vu: {
      icon: <MdOutlineMiscellaneousServices />,
      title: t("dich_vu"),
    },
    hinh_thuc_thanh_toan: {
      icon: <MdPayment />,
      title: t("hinh_thuc_thanh_toan"),
    },
    ty_gia_loai_tien: {
      icon: <MdAttachMoney />,
      title: t("ty_gia_loai_tien"),
    },
    cau_hinh_cam_rut_dien_lanh: {
      icon: <MdOutlinePower />,
      title: t("cau_hinh_cam_rut_dien_lanh"),
    },
    cau_hinh_thoi_gian_luu_bai: {
      icon: <MdAccessTime />,
      title: t("cau_hinh_thoi_gian_luu_bai"),
    },
    quan_ly_edo: {
      icon: <MdAccessTime />,
      title: t("quan_ly_edo"),
    },
    phat_hanh_hoa_don: {
      icon: <BsSendArrowUp />,
      title: t("phat_hanh_hoa_don"),
    },
    tao_hoa_don_tay: {
      icon: <FaFileSignature />,
      title: t("tao_hoa_don_tay"),
    },
    khach_hang: {
      icon: <CiUser />,
      title: t("khach_hang"),
    },
    hop_dong: {
      icon: <FaTools />,
      title: t("hop_dong"),
    },
  };
  const groupMapping: GroupMapping = {
    danh_muc: {
      title: t("title_group_2"),
      icon: <AiOutlineUsergroupAdd />,
      order: 1,
    },
    thu_tuc: {
      title: t("title_group_1"),
      icon: <AiOutlineUser />,
      order: 2,
    },
    hop_dong_bieu_cuoc: {
      title: t("title_group_3"),
      icon: <BsBookmark />,
      order: 3,
    },
    hoa_don: {
      title: t("title_group_4"),
      icon: <LiaFileInvoiceDollarSolid />,
      order: 3,
    },
    cong_cu: {
      title: t("title_group_5"),
      icon: <FaTools />,
      order: 3,
    },
  };

  return (
    <div
      className={`menu-container ${openMenu ? "oppenned" : ""}`}
      style={{
        position: "relative",
        transition: "flex-basis 0.3s ease",
        flexBasis: openMenu ? "0%" : "102px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
      }}
    >
      {/* Menu trượt */}
      <div
        className={`menu-slide ${openMenu ? "open" : ""}`}
        style={{
          height: 500,
          zIndex: 2,
          width: "calc(100vw)",
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          background:
            "linear-gradient(to right,rgba(20, 56, 79, 0.76),rgba(4, 120, 140, 0.76))",
          boxShadow: "0 3px 5px rgba(0, 0, 0, .65)",
          padding: 12,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
          position: "absolute",
          left: 0,
          top: openMenu ? "87%" : "-802%",
          transition: "all 0.5s ease",
        }}
      >
        <div style={{ width: "100%", height: "100%", position: "relative" }}>
          {/* Element */}
          <div
            style={{
              width: "100%",
              height: "100%",
              padding: 12,
              opacity: openMenu ? 1 : 0,
            }}
          >
            <SiderComponents2
              setOpenMenu={setOpenMenu}
              phanhe="billing"
              menuMapping={menuMapping}
              groupMapping={groupMapping}
            />
          </div>

          {/* Button */}
          <div
            style={{
              zIndex: 3,
              position: "absolute",
              top: "110%",
              width: 100,
              height: 100,
              borderRadius: "10%",
              transition: "transform 0.3s ease",
            }}
            onClick={handleToggleMenu}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                position: "relative",
              }}
            >
              <div
                style={{
                  width: 50,
                  height: 50,
                  position: "absolute",
                  rotate: openMenu ? "0deg" : "-8deg",
                  transition: "all 0.5s ease",
                  animationDelay: "0.5s",
                  left: -10,
                }}
              >
                <div className={`object ${openMenu ? "active" : ""}`}>
                  <div className="object-rope"></div>
                  <div className="object-shape">
                    {/* Hitbox */}
                    <div
                      style={{
                        width: 90,
                        height: 80,
                        borderRadius: 14,
                        background: `linear-gradient(to right, #0d47a1, #1e88e5)`,
                        boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.4)",
                        transform: "translateX(-2.7px)",
                        cursor: "pointer",
                      }}
                      className="hitbox"
                    >
                      <PiStackLight color="#fff" size={60} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
