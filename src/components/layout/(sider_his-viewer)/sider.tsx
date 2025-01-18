"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
import { AiOutlineHome } from "react-icons/ai";
import { IoIosFiling } from "react-icons/io";
import { MdOutlineHomeRepairService } from "react-icons/md";
import { GiCrane, GiOpenGate, GiWeight } from "react-icons/gi";
import { PiShippingContainerLight } from "react-icons/pi";
import { SiPolywork } from "react-icons/si";
import { BiSlideshow } from "react-icons/bi";
import { IoWarningOutline } from "react-icons/io5";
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

export default function SiderHisViewer() {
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
  const t = useTranslations("SiderHisViewer");
  const menuMapping: MenuMapping = {
    cong: { icon: <PiShippingContainerLight />, title: t("container") },
    cong_viec_cau: { icon: <GiCrane />, title: t("crane_work") },
    cong_viec_bai: { icon: <SiPolywork />, title: t("yard_work") },
    cong_viec_cong: { icon: <GiOpenGate />, title: t("gate_work") },
    canh_bao_cong: {
      icon: <IoWarningOutline />,
      title: t("container_warning"),
    },
    lich_su_hien_thi_va_tai: {
      icon: <BiSlideshow />,
      title: t("display_n_download_history"),
    },
    lich_su_thay_doi_cont_trong_lenh: {
      icon: <IoIosFiling />,
      title: t("container_change_history_in_order"),
    },
    lich_su_trong_luong_can_tram: {
      icon: <GiWeight />,
      title: t("weight_station_history"),
    },
    lich_su_lenh_dich_vu: {
      icon: <MdOutlineHomeRepairService />,
      title: t("service_order_history"),
    },
  };
  const groupMapping: GroupMapping = {
    hien_thi_lich_su: {
      title: t("title_group_1"),
      icon: <AiOutlineHome />,
      order: 1,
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
              phanhe="his"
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
