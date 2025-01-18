"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
import { AiOutlineHome, AiOutlineSchedule } from "react-icons/ai";
import { GrPlan } from "react-icons/gr";
import { BsJournalBookmark } from "react-icons/bs";
import { IoIosFiling, IoIosList } from "react-icons/io";
import { FiAnchor } from "react-icons/fi";
import {
  MdOutlineConfirmationNumber,
  MdOutlineHomeRepairService,
  MdOutlinePreview,
  MdTrolley,
} from "react-icons/md";
import { RiShipLine } from "react-icons/ri";
import { GiCargoCrane } from "react-icons/gi";
import { TbBrandGoogleBigQuery } from "react-icons/tb";
import { useTranslations } from "next-intl";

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

export default function SiderBerth() {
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
  const t = useTranslations("SiderBerth");
  const menuMapping: MenuMapping = {
    danh_sach_ben: { icon: <FiAnchor />, title: t("terminals_list") },
    danh_sach_bitt: { icon: <MdTrolley />, title: t("bitt_list") },
    lich_trinh_tau: { icon: <AiOutlineSchedule />, title: t("train_schedule") },
    dang_ky_cau_ben: { icon: <GiCargoCrane />, title: t("berth_register") },
    thong_tin_tau_cap_ben: {
      icon: <RiShipLine />,
      title: t("ship_arrival_information"),
    },
    xac_nhan_thong_tin_tau: {
      icon: <MdOutlineConfirmationNumber />,
      title: t("confirm_ship_information"),
    },
    khai_bao_tau_cap_cang_khac: {
      icon: <IoIosFiling />,
      title: t("declare_ship_another_port"),
    },
    dich_vu_tau: {
      icon: <MdOutlineHomeRepairService />,
      title: t("train_service"),
    },
    danh_sach_thong_tin_tau_salan: {
      icon: <IoIosList />,
      title: t("ship_barge_information_list"),
    },
    xem_ke_hoach_ben: {
      icon: <MdOutlinePreview />,
      title: t("view_dock_plan"),
    },
    nhat_ky_theo_doi_sau: {
      icon: <BsJournalBookmark />,
      title: t("log_follow_up"),
    },
  };
  const groupMapping: GroupMapping = {
    dinh_nghia: {
      title: t("title_group_1"),
      icon: <AiOutlineHome />,
      order: 1,
    },
    ke_hoach: {
      title: t("title_group_2"),
      icon: <GrPlan />,
      order: 2,
    },
    truy_van: {
      title: t("title_group_3"),
      icon: <TbBrandGoogleBigQuery />,
      order: 3,
    },
  };
  return (
    <div
      className={`menu-container ${openMenu ? "oppenned" : ""}`}
      style={{
        position: "relative",
        transition: "flex-basis 0.3s ease",
        flexBasis: openMenu ? "0%" : "4.5%",
        marginRight: openMenu ? 0 : 12,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
        marginLeft: 12,
      }}
    >
      {/* Menu trượt */}
      <div
        className={`menu-slide ${openMenu ? "open" : ""}`}
        style={{
          height: 500,
          zIndex: 2,
          width: "calc(100vw - 32px)",
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          background:
            "linear-gradient(to right,rgba(20, 56, 79, 0.76),rgba(4, 120, 140, 0.76))",
          boxShadow: "0 3px 5px rgba(0, 0, 0, .65)",
          transform: "translate(2px, -0vh)",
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
              phanhe="berth"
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
                        height: 90,
                        borderRadius: 14,
                        backgroundColor: "#2a3663",
                        opacity: 0.85,
                        transform: "translateX(-2.7px)",
                        cursor: "pointer",
                      }}
                      className="hitbox"
                    >
                      <div
                        style={{
                          transform: "translate(-45px, -45px)",
                        }}
                      >
                        <div id="container">
                          <div className="square"></div>
                          <div className="square"></div>
                          <div className="square"></div>
                          <div className="square"></div>
                        </div>
                      </div>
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
