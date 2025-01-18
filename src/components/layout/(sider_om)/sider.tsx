"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
import {
  AiOutlineApi,
  AiOutlineAppstoreAdd,
  AiOutlineCar,
  AiOutlineContacts,
  AiOutlineContainer,
  AiOutlineDashboard,
  AiOutlineExpand,
  AiOutlineFieldTime,
  AiOutlineFile,
  AiOutlineFileText,
  AiOutlineGateway,
  AiOutlineGold,
  AiOutlineNodeExpand,
  AiOutlineNodeIndex,
  AiOutlineProduct,
  AiOutlineQrcode,
  AiOutlineRise,
  AiOutlineSchedule,
  AiOutlineSearch,
  AiOutlineSwap,
  AiOutlineSync,
  AiOutlineThunderbolt,
  AiOutlineTruck,
  AiOutlineUngroup,
  AiOutlineUnorderedList,
} from "react-icons/ai";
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

export default function SiderOM() {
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
  const t = useTranslations("SiderOM");
  const menuMapping: MenuMapping = {
    doi_chieu: { icon: <AiOutlineSwap />, title: t("reconcile") },
    luoc_khai_hang_hoa: {
      icon: <AiOutlineSchedule />,
      title: t("cargo_manifest"),
    },
    so_do_ham_hang: {
      icon: <AiOutlineGateway />,
      title: t("stowage_bay_plan"),
    },
    container_qua_canh: {
      icon: <AiOutlineGold />,
      title: t("in_transit_container"),
    },
    danh_sach_container_xuat_tau: {
      icon: <AiOutlineFile />,
      title: t("outbound_container_list"),
    },
    chuyen_tau_nhanh: {
      icon: <AiOutlineFieldTime />,
      title: t("fast_vessel_transfer"),
    },
    chuyen_rong_sang_xuat_tau: {
      icon: <AiOutlineExpand />,
      title: t("empty_container_transfer_for_export"),
    },
    chuyen_tau: {
      icon: <AiOutlineSync />,
      title: t("vessel_transfer"),
    },
    xuat_giao_thang: {
      icon: <AiOutlineNodeExpand />,
      title: t("direct_delivery"),
    },
    cap_nhat_to_khai_HQ: {
      icon: <AiOutlineFileText />,
      title: t("customs_declaration_update"),
    },
    truy_van_thong_tin_container: {
      icon: <AiOutlineContacts />,
      title: t("container_information_query"),
    },
    truy_van_container_theo_danh_sach: {
      icon: <AiOutlineCar />,
      title: t("query_containers_by_list"),
    },
    truy_van_danh_sach_container: {
      icon: <AiOutlineRise />,
      title: t("container_list_query"),
    },
    cap_nhat_thong_tin_vgm: {
      icon: <AiOutlineProduct />,
      title: t("vgm_information_update"),
    },
    cam_rut_container_lanh: {
      icon: <AiOutlineApi />,
      title: t("plugging_unplugging_reefer_containers"),
    },
    giam_sat_container_lanh: {
      icon: <AiOutlineSearch />,
      title: t("reefer_monitor"),
    },
    PTI: {
      icon: <AiOutlineUngroup />,
      title: "PTI",
    },
    thiet_lap_gio_kiem_tra_lanh: {
      icon: <AiOutlineFieldTime />,
      title: t("setting_reefer_inspection_time"),
    },
    danh_sach_container_lanh: {
      icon: <AiOutlineUnorderedList />,
      title: t("reefer_list"),
    },
    lich_su_giam_sat_container_lanh: {
      icon: <AiOutlineNodeIndex />,
      title: t("reefer_monitor_history"),
    },
    xac_nhan_so_gio_su_dung_dien_cua_container_lanh: {
      icon: <AiOutlineThunderbolt />,
      title: t("reefer_electricity_usage_hours"),
    },
    ket_toan_san_luong_dien_lanh: {
      icon: <AiOutlineContainer />,
      title: t("report_electrical_refrigeration"),
    },
    san_luong_cam_rut_container_lanh: {
      icon: <AiOutlineDashboard />,
      title: t("report_on_reefer_container"),
    },
  };
  const groupMapping: GroupMapping = {
    hang_nhap: {
      title: t("title_group_1"),
      icon: <AiOutlineTruck />,
      order: 1, // Vị trí thứ 1
    },
    hang_xuat: {
      title: t("title_group_2"),
      icon: <AiOutlineAppstoreAdd />,
      order: 2, // Vị trí thứ 2
    },
    container: {
      title: t("title_group_3"),
      icon: <AiOutlineQrcode />,
      order: 3, // Vị trí thứ 3
    },
    container_lanh: {
      title: t("title_group_4"),
      icon: <AiOutlineProduct />,
      order: 4, // Vị trí thứ 4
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
              phanhe="om"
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
