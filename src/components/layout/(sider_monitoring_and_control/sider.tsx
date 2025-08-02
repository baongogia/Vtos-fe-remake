"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
import {
  AiFillBank,
  AiOutlineDownload,
  AiOutlineEye,
  AiOutlineFileDone,
  AiOutlineGold,
  AiOutlineHome,
  AiOutlineInbox,
  AiOutlineLaptop,
  AiOutlineLineChart,
  AiOutlineMobile,
  AiOutlinePrinter,
  AiOutlineRedo,
  AiOutlineSearch,
  AiOutlineTool,
  AiOutlineTruck,
  AiOutlineUpload,
  AiOutlineVideoCamera,
} from "react-icons/ai";
import { useTranslations } from "next-intl";
import { PiStackLight } from "react-icons/pi";
import { FaShip } from "react-icons/fa";
import { GiCargoShip, GiCrane } from "react-icons/gi";
import { MdOutlineWarehouse } from "react-icons/md";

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

export default function SiderMC() {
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
  const t = useTranslations("SiderMC");
  const menuMapping: MenuMapping = {
    //Bãi
    cong_viec_tai_bai: { icon: <AiOutlineFileDone />, title: t("yardJob") },
    dao_chuyen_tai_bai: {
      icon: <AiOutlineRedo />,
      title: t("shiftingYard"),
    },
    giam_sat_bai: {
      icon: <AiOutlineEye />,
      title: t("yardMonitor"),
    },
    cau_hinh_bai: {
      icon: <AiOutlineTool />,
      title: t("yardConfig"),
    },
    phan_bo_thiet_bi: {
      icon: <AiOutlinePrinter />,
      title: t("equipAllocate"),
    },
    //Sà lan
    nhap_sa_lan: {
      icon: <AiOutlineDownload />,
      title: t("bargeImport"),
    },
    xuat_sa_lan: {
      icon: <AiOutlineUpload />,
      title: t("bargeExport"),
    },
    //Tàu
    cong_viec_cau_tau: {
      icon: <GiCrane />,
      title: t("shipJob"),
    },
    giam_sat_container_tren_tau: {
      icon: <AiOutlineVideoCamera />,
      title: t("containerMonitor"),
    },
    //CFS
    dong_rut_hang: {
      icon: <AiOutlineInbox />,
      title: t("stuffingUnstuffing"),
    },
    xac_nhan_lenh_dich_vu: {
      icon: <AiOutlineLineChart />,
      title: t("confirmService"),
    },
    //Thiết bị
    quan_li_thiet_bi: {
      icon: <AiOutlineMobile />,
      title: t("equipManagement"),
    },
    gan_dau_keo: {
      icon: <AiOutlineTruck />,
      title: t("truckAllocate"),
    },
    truy_van_thong_tin_container: {
      icon: <AiOutlineSearch />,
      title: t("container_query_infor"),
    },
    cong_viec_cong: {
      title: t("job_gate"),
      icon: <AiOutlineHome />,
    },
  };
  const groupMapping: GroupMapping = {
    bai: {
      title: t("title_group_1"),
      icon: <AiOutlineGold />,
      order: 1, // Vị trí thứ 1
    },
    sa_lan: {
      title: t("title_group_2"),
      icon: <FaShip />,
      order: 2, // Vị trí thứ 2
    },
    tau: {
      title: t("title_group_3"),
      icon: <GiCargoShip />,
      order: 3, // Vị trí thứ 3
    },
    cfs: {
      title: t("title_group_4"),
      icon: <MdOutlineWarehouse />,
      order: 4, // Vị trí thứ 4
    },
    truy_van: {
      title: t("title_group_5"),
      icon: <AiOutlineSearch />,
      order: 5, // Vị trí thứ 4
    },
    cong: {
      title: t("title_group_6"),
      icon: <AiFillBank />,
      order: 6, // Vị trí thứ 4
    },
    thiet_bi: {
      title: t("title_group_7"),
      icon: <AiOutlineLaptop />,
      order: 7, // Vị trí thứ 4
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
          width: "100vw",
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
              phanhe="mc"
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
