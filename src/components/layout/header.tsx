import { Breadcrumb, Dropdown, Layout, MenuProps, Modal } from "antd";
import "./index.scss";
import { FaRegUser } from "react-icons/fa";
import { IoSettingsOutline } from "react-icons/io5";
import { IoMdLogOut, IoMdNotificationsOutline } from "react-icons/io";
import ChooseCategory from "../chooseCategory";
import { useCallback, useEffect, useState } from "react";
import LocaleSwitcher from "../changeLanguage";
/* eslint-disable @typescript-eslint/no-explicit-any */
const { Header } = Layout;
interface Module {
  module_code: string;
  module_name: string;
}
const listModule: Module[] = JSON.parse(
  `[{\"module_code\": \"CA\", \"module_name\": \"Category\"},{\"module_code\": \"OM\", \"module_name\": \"Operation Management\"},{\"module_code\": \"MC\", \"module_name\": \"Monitoring and Control\"},{\"module_code\": \"YARD\", \"module_name\": \"Yard Planning\"}, \t\t\t\t{\"module_code\": \"SHIP\", \"module_name\": \"Ship Planning\"},{\"module_code\": \"CD\", \"module_name\": \"Change Data\"},{\"module_code\": \"BERTH\", \"module_name\": \"Berth Planning\"}, \t\t\t\t{\"module_code\": \"HIS\", \"module_name\": \"His Viewer\"},{\"module_code\": \"RP\", \"module_name\": \"Report\"},{\"module_code\": \"EDI\", \"module_name\": \"Electronic Data Interchange\"}]`
);
interface ShipInfo {
  shipId: string;
  trip?: number;
  year?: number;
  shipName?: string;
  shipBrand?: string;
}
const HeaderMain = ({
  collapsed,
  shipInfo,
  setShipInfo,
}: {
  collapsed: boolean;
  shipInfo: ShipInfo | null;
  setShipInfo: React.Dispatch<React.SetStateAction<ShipInfo | null>>;
}) => {
  const [submoduleName, setSubmoduleName] = useState<string>("");
  const [subCategoryName, setSubCategoryName] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  // // Wrapping localStorage.setItem to automatically trigger the custom event
  // const originalSetItem = localStorage.setItem;
  // localStorage.setItem = function (key: string, value: string) {
  //   const oldValue = localStorage.getItem(key);
  //   if (oldValue !== value) {
  //     // Chỉ phát sự kiện khi giá trị thay đổi
  //     originalSetItem.apply(this, arguments as any);
  //     const event = new Event("localStorageUpdate");
  //     window.dispatchEvent(event);
  //   }
  // };

  const loadShipInfo = () => {
    const storageData = localStorage.getItem("selectedData");
    if (storageData) {
      try {
        const parsedData = JSON.parse(storageData);
        if (parsedData.shipId) {
          if (
            !shipInfo ||
            parsedData.shipId !== shipInfo.shipId ||
            parsedData.trip !== shipInfo.trip ||
            parsedData.year !== shipInfo.year ||
            parsedData.shipName !== shipInfo.shipName ||
            parsedData.shipBrand !== shipInfo.shipBrand
          ) {
            setShipInfo({
              shipId: parsedData.shipId,
              trip: parsedData.trip || "",
              year: parsedData.year || "",
              shipName: parsedData.shipName || "",
              shipBrand: parsedData.shipBrand || "",
            });
          }
        }
      } catch (error) {
        console.error("Error parsing localStorage data:", error);
      }
    }
  };

  const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
    return null;
  };

  const getSubmoduleNameFromCookies = useCallback(() => {
    let savedSubmodule = getCookie("submodule");
    if (savedSubmodule) {
      savedSubmodule = decodeURIComponent(savedSubmodule)
        .replace(/\//g, "")
        .replace(/%2F/g, "");

      const matchedModule = listModule.find(
        (module) =>
          module.module_code.toLowerCase() === savedSubmodule?.toLowerCase()
      );
      if (matchedModule) {
        setSubmoduleName(matchedModule.module_name);
      }
    }
  }, []);
  const findSubCategoryTitle = () => {
    const category = localStorage.getItem("selectedMenuItem");
    setCategory(category || "");

    const activeIndex = parseInt(
      localStorage.getItem(`activeIndex_${category}`) || "0",
      10
    );

    const categoriesData = JSON.parse(
      localStorage.getItem("categoriesData") || "{}"
    );
    if (
      category &&
      categoriesData[category] &&
      categoriesData[category].length > 0 && // Check if there are items in categoriesData[category]
      categoriesData[category][activeIndex]
    ) {
      setSubCategoryName(categoriesData[category][activeIndex].title);
    } else {
      setSubCategoryName(""); // Set to empty string if no valid data is found
    }
  };

  useEffect(() => {
    const handleStorageChange = () => {
      getSubmoduleNameFromCookies();
      findSubCategoryTitle();
      loadShipInfo();
    };

    // Initial load
    handleStorageChange();

    // Listen for custom "localStorageUpdate" and "storage" events
    window.addEventListener("localStorageUpdate", handleStorageChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("localStorageUpdate", handleStorageChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [loadShipInfo, getSubmoduleNameFromCookies, findSubCategoryTitle]); // Ensure you don't put unnecessary dependencies here

  // Kiểm tra để hiển thị Breadcrumb chỉ với giá trị hợp lệ
  const breadcrumbItems = [
    submoduleName && { title: submoduleName },
    category && { title: category },
    subCategoryName && {
      title: (
        <p style={{ color: "#DDDDDD", fontSize: "16px", fontWeight: "500" }}>
          {subCategoryName}
        </p>
      ),
    },
  ].filter(Boolean); // Lọc những giá trị null/undefined

  const items: MenuProps["items"] = [
    {
      label: <div onClick={() => showModal()}>Chọn phân hệ</div>,
      key: "0",
    },
    // {
    //   label: <a href="https://www.aliyun.com">2nd menu item</a>,
    //   key: "1",
    // },
  ];

  const [isModalOpen, setIsModalOpen] = useState(false);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <Header
        style={{
          padding: 0,
          margin: collapsed ? "0px 16px 0px 12px" : "0px 12px",
        }}
        className="headerS"
      >
        <div className="headerS__title-left">
          <p>VIETNAM TERMINAL OPERATION SYSTEM</p>
          <span>
            <Breadcrumb items={breadcrumbItems as any[]} />
          </span>
        </div>
        <div className="headerS__title-right">
          <div className="user">
            <FaRegUser size={20} />
            <span>nguyenvana@gmail.com</span>
          </div>

          <LocaleSwitcher />

          <div className="icon">
            <Dropdown
              menu={{ items }}
              trigger={["click"]}
              placement="bottomRight"
              arrow={{ pointAtCenter: true }}
            >
              <IoSettingsOutline size={20} />
            </Dropdown>
            <IoMdNotificationsOutline size={20} />
            <IoMdLogOut size={20} />
          </div>
        </div>
      </Header>
      {shipInfo ? (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            margin: collapsed ? "0px 16px 0px 250px" : "0px 16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "6px 10px",
              backgroundColor: "#13A4D9",
              opacity: "0.8",
              border: "1px solid #5DC9EF",
              color: "white",
              borderBottomLeftRadius: "10px",
              borderBottomRightRadius: "10px",
              fontSize: "16px",
            }}
          >
            {shipInfo.shipName
              ? `Vessel Define - ${shipInfo.shipId}/${shipInfo.shipName}`
              : `Ship planing - ${shipInfo.shipId}/${shipInfo.trip}/${shipInfo.year}`}
          </div>
        </div>
      ) : null}
      <Modal
        title="Chọn phân hệ"
        open={isModalOpen}
        onCancel={handleClose}
        footer={null}
      >
        <ChooseCategory />
      </Modal>
    </>
  );
};

export default HeaderMain;
