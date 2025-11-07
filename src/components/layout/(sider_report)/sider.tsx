"use client";
import React, { useEffect, useState } from "react";
import "./index.scss";
import {
  AiOutlineBarChart,
  AiOutlineCalculator,
  AiOutlineDatabase,
  AiOutlineExclamationCircle,
  AiOutlineFileAdd,
  AiOutlineFileDone,
  AiOutlineFileSearch,
  AiOutlineFileText,
  AiOutlineLogin,
  AiOutlineReload,
  AiOutlineSwap,
  AiOutlineTool,
} from "react-icons/ai";
import { FaChartBar, FaShip, FaTools, FaWarehouse } from "react-icons/fa";
import { FiMap } from "react-icons/fi";
import {
  GiCargoCrane,
  GiCargoShip,
  GiOpenGate,
  GiSnowflake2,
} from "react-icons/gi";
import {
  IoBusinessOutline,
  IoConstructOutline,
  IoCubeOutline,
  IoWarningOutline,
} from "react-icons/io5";
import {
  MdDevices,
  MdOutlineDesignServices,
  MdOutlineFilterFrames,
  MdOutlineReport,
} from "react-icons/md";
import {
  RiExchangeLine,
  RiFileChartLine,
  RiShipLine,
  RiSnowyLine,
} from "react-icons/ri";
import { TbShip } from "react-icons/tb";
import SiderComponents2 from "@/components/siderComponents/sider";
import { useTranslations } from "next-intl";
import { PiStackLight } from "react-icons/pi";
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
export default function NewSiderRP() {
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
  const t = useTranslations("SiderReport");
  const menuMapping: MenuMapping = {
    thong_ke_ton_bai: {
      icon: <AiOutlineDatabase />,
      title: t("yard_inventory_statistics"),
    }, // Thống kê tồn bãi
    dich_vu_cont: { icon: <IoCubeOutline />, title: t("container_services") }, // Dịch vụ cont
    dao_chuyen_bai: {
      icon: <RiExchangeLine />,
      title: t("yard_transfer_operations"),
    }, // Đảo chuyển bãi
    dao_chuyen_noi_bo: {
      icon: <AiOutlineSwap />,
      title: t("internal_yard_relocation"),
    }, // Đảo chuyển nội bộ
    bien_dong_bai: {
      icon: <GiCargoShip />,
      title: t("yard_fluctuation_report"),
    }, // Biến động bãi
    thong_ke_ha_bai_lay_nguyen: {
      icon: <AiOutlineBarChart />,
      title: t("yard_dropOff_or_pickup_statistics"),
    }, // Thống kê hạ bãi/lấy nguyên
    bao_cao_dong_rut: {
      icon: <AiOutlineFileDone />,
      title: t("stuffing_unstuffing_report"),
    }, // Báo cáo đóng/rút
    phat_hanh_lenh: { icon: <AiOutlineFileAdd />, title: t("order_issuance") }, // Phát hành lệnh
    bao_cao_luu_bai: {
      icon: <AiOutlineFileSearch />,
      title: t("yard_storage_report"),
    }, // Báo cáo lưu bãi
    ket_toan_nang_ha: {
      icon: <AiOutlineCalculator />,
      title: t("handling_reconciliation"),
    }, // Kết toán nâng hạ
    san_luong_co_gioi: {
      icon: <IoConstructOutline />,
      title: t("mechanical_equipment_productivity"),
    }, // Sản lượng cơ giới
    san_luong_de: { icon: <GiCargoCrane />, title: t("chassis_productivity") }, // Sản lượng đế
    cong_vao_ra: { icon: <AiOutlineLogin />, title: t("gate_in_out") }, // Gate in/out
    bien_ban_ket_toan_giao_nhan_hang: {
      icon: <AiOutlineFileText />,
      title: t("cargo_handover_reconciliation_record"),
    }, // Biên bản kết toán giao nhận hàng
    ket_toan_xep_do_cont: {
      icon: <RiFileChartLine />,
      title: t("container_loading_unloading_reconciliation"),
    }, // Kết toán xếp dỡ container
    bao_cao_xep_do_tau_theo_chuyen: {
      icon: <MdOutlineReport />,
      title: t("vessel_loading_unloading_report_by_voyage"),
    }, // Báo cáo xếp dỡ tàu theo chuyến
    bien_ban_giao_nhan_cont_lanh: {
      icon: <RiSnowyLine />,
      title: t("cold_container_handover_record"),
    }, // Biên bản giao nhận container lạnh
    bien_ban_giao_nhan_cont_nguy_hiem: {
      icon: <IoWarningOutline />,
      title: t("dangerous_goods_container_handover_record"),
    }, // Biên bản giao nhận container nguy hiểm
    bien_ban_giao_nhan_cont_oog: {
      icon: <MdOutlineFilterFrames />,
      title: t("oog_container_handover_record"),
    }, // Biên bản giao nhận container OOG
    san_luong_cont_thong_qua_cang: {
      icon: <FaWarehouse />,
      title: t("container_throughput_report_port"),
    }, // Sản lượng container thông qua cảng
    san_luong_cont_thong_qua_tau: {
      icon: <FaShip />,
      title: t("container_throughput_report_vessel"),
    }, // Sản lượng container thông qua tàu
    san_luong_cont_theo_chu_tau: {
      icon: <IoBusinessOutline />,
      title: t("container_throughput_report_owner_vessel"),
    }, // Sản lượng container theo chủ tàu
    bao_cao_cont_restow: {
      icon: <AiOutlineReload />,
      title: t("restow_container_report"),
    }, // Báo cáo container Restow
    bao_cao_sai_mat_chi: {
      icon: <AiOutlineExclamationCircle />,
      title: t("seal_missing_damage_report"),
    }, // Báo cáo sai/mất chì
    bien_ban_giao_nhan_cont_hu_hong: {
      icon: <AiOutlineTool />,
      title: t("damaged_container_handover_record"),
    }, // Biên bản giao nhận container hư hỏng
    cont_lanh_xep_do_tau: {
      icon: <GiSnowflake2 />,
      title: t("cold_container_loading_unloading_report"),
    }, // Container lạnh xếp dỡ tàu
    bao_cao_cont_nhap_xuat_sa_lan: {
      icon: <RiShipLine />,
      title: t("barge_import_export_container_report"),
    }, // Báo cáo container nhập/xuất sà lan
    bao_cao_san_luong_xep_do_cont_theo_sa_lan: {
      icon: <FaChartBar />,
      title: t("container_loading_unloading_productivity_report_barge"),
    }, // Báo cáo sản lượng xếp dỡ container theo sà lan
    thiet_ke_mau_bao_cao: {
      icon: <MdOutlineDesignServices />,
      title: t("report_template_design"),
    },
    danh_sach_cont_nhap_xuat_tau: {
      icon: <FaShip />,
      title: t("container_import_export_list_vessel"),
    },
    nhap_xuat_container_theo_chu_tau: {
      icon: <PiStackLight />,
      title: t("container_import_export_list_owner_vessel"),
    },
    san_luong_xep_do: {
      icon: <RiExchangeLine />,
      title: t("container_loading_unloading_productivity_report_vessel"),
    },
    tien_do_giao_nhan_container: {
      icon: <AiOutlineFileSearch />,
      title: t("container_handover_record"),
    },
  };
  const groupMapping: GroupMapping = {
    bai: {
      title: t("title_group_1"),
      icon: <FiMap />,
      order: 1,
    },
    thiet_bi: {
      title: t("title_group_2"),
      icon: <MdDevices />,
      order: 2,
    },
    cong: {
      title: t("title_group_3"),
      icon: <GiOpenGate />,
      order: 3,
    },
    tau: {
      title: t("title_group_4"),
      icon: <TbShip />,
      order: 4,
    },
    sa_lan: {
      title: t("title_group_5"),
      icon: <GiCargoShip />,
      order: 5,
    },
    cong_cu: {
      title: t("title_group_6"),
      icon: <FaTools />,
      order: 6,
    },
  };

  return (
    <div
      className={`menu-container ${openMenu ? "oppenned" : ""}`}
      style={{
        position: "relative",
        transition: "flex-basis 0.3s ease",
        flexBasis: openMenu ? "0%" : "102px",
        width: 100,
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
              phanhe="rp"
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
