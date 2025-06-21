/* eslint-disable @typescript-eslint/no-explicit-any */
import AgGridComponent from "@/components/basicUI/cTableAG";
import { useTranslations } from "next-intl";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { FaChartBar } from "react-icons/fa";
import { GrDocumentText } from "react-icons/gr";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import CustomPinnedRowRenderer from "./CustomPinnedRowRenderer";
import { AgGridReact } from "@ag-grid-community/react";
interface TotalStaffProps {
  shipKey: string;
}
const TotalStaff: React.FC<TotalStaffProps> = ({ shipKey }) => {
  console.log(shipKey);
  const t = useTranslations("OutputStaff");
  const [toggleViewMode, setToggleViewMode] = useState("chart");
  const gridRef = useRef<AgGridReact>(null);
  const columnDefs = [
    {
      headerName: t("Staff"),
      field: "staff",
      cellRendererSelector: (params: any) => {
        if (params.node.rowPinned) {
          return {
            component: CustomPinnedRowRenderer,
            params: {
              style: { color: "#5577CC" },
            },
          };
        } else {
          // rows that are not pinned don't use any cell renderer
          return undefined;
        }
      },
    }, //Nhân Viên
    {
      headerName: t("TotalStaff1"),
      children: [
        {
          headerName: t("importShip"), //Nhập tàu
          children: [
            {
              headerName: "20'F",
              field: "iSf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "iSf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "iSe20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "iSe40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
        {
          headerName: t("exportShip"), //Xuất tàu
          children: [
            {
              headerName: "20'F",
              field: "eSf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "eSf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "eSe20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "eSe40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
        {
          headerName: t("importYard"), //Nhập Bãi
          children: [
            {
              headerName: "20'F",
              field: "iYf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "iYf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "iYe20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "iYe40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
        {
          headerName: t("exportYard"), //Xuất Bãi
          children: [
            {
              headerName: "20'F",
              field: "eYf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "eYf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "eYe20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "eYe40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
        {
          headerName: t("PVgutted"), //Pv rút ruột
          children: [
            {
              headerName: "20'F",
              field: "pGf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "pGf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "pGe20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "pGe40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
        {
          headerName: t("PV'spackagedgoods"), //PV đóng hàng
          children: [
            {
              headerName: "20'F",
              field: "pSf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "pSf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "pSe20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "pSe40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
        {
          headerName: t("cleaned"), //dọn dẹp
          children: [
            {
              headerName: "20'F",
              field: "cf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "cf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "ce20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "ce40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
        {
          headerName: t("transferred"), //Chuyển giao
          children: [
            {
              headerName: "20'F",
              field: "tFf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "tFf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "tFe20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "tFe40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
        {
          headerName: t("inspected/disinfected/evaluated"), //Kiểm hóa/Hun trùng/Giám định
          children: [
            {
              headerName: "20'F",
              field: "iDEf20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'F",
              field: "iDEf40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "20'E",
              field: "iDEe20",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
            {
              headerName: "40'E",
              field: "iDEe40",
              cellStyle: {
                textAlign: "right", // Căn lề trái cho số
              },
            },
          ],
        },
      ],
    }, //Tổng
    {
      headerName: t("total"),
      field: "total",
      cellStyle: {
        textAlign: "right", // Căn lề trái cho số
      },
    },
  ];
  const [rowData] = useState([
    {
      staff: "A",
      shipKey: "HMM",
      total: 705,
      iSf20: 150,
      iSf40: 80,
      iSe20: 120,
      iSe40: 60,
      eSf20: 45,
      eSf40: 75,
      eSe20: 90,
      eSe40: 50,
      iYf20: 30,
      iYf40: 25,
      iYe20: 60,
      iYe40: 35,
      eYf20: 40,
      eYf40: 30,
      eYe20: 55,
      eYe40: 40,
      pGf20: 120,
      pGf40: 90,
      pGe20: 150,
      pGe40: 70,
      pSf20: 50,
      pSf40: 65,
      pSe20: 85,
      pSe40: 55,
      cf20: 30,
      cf40: 25,
      ce20: 40,
      ce40: 35,
      tFf20: 50,
      tFf40: 40,
      tFe20: 60,
      tFe40: 45,
      iDEf20: 70,
      iDEf40: 80,
      iDEe20: 90,
      iDEe40: 55,
    },
    {
      staff: "B",
      shipKey: "COSCO",
      total: 800,
      iSf20: 160,
      iSf40: 85,
      iSe20: 130,
      iSe40: 70,
      eSf20: 50,
      eSf40: 80,
      eSe20: 95,
      eSe40: 60,
      iYf20: 35,
      iYf40: 30,
      iYe20: 65,
      iYe40: 40,
      eYf20: 45,
      eYf40: 35,
      eYe20: 60,
      eYe40: 45,
      pGf20: 130,
      pGf40: 100,
      pGe20: 160,
      pGe40: 75,
      pSf20: 55,
      pSf40: 70,
      pSe20: 90,
      pSe40: 60,
      cf20: 35,
      cf40: 30,
      ce20: 45,
      ce40: 40,
      tFf20: 60,
      tFf40: 50,
      tFe20: 70,
      tFe40: 50,
      iDEf20: 75,
      iDEf40: 85,
      iDEe20: 95,
      iDEe40: 60,
    },
    {
      staff: "C",
      shipKey: "ONE",
      total: 750,
      iSf20: 140,
      iSf40: 70,
      iSe20: 110,
      iSe40: 65,
      eSf20: 40,
      eSf40: 70,
      eSe20: 85,
      eSe40: 55,
      iYf20: 25,
      iYf40: 20,
      iYe20: 55,
      iYe40: 30,
      eYf20: 35,
      eYf40: 28,
      eYe20: 50,
      eYe40: 38,
      pGf20: 115,
      pGf40: 85,
      pGe20: 145,
      pGe40: 68,
      pSf20: 48,
      pSf40: 62,
      pSe20: 82,
      pSe40: 53,
      cf20: 32,
      cf40: 27,
      ce20: 42,
      ce40: 33,
      tFf20: 55,
      tFf40: 45,
      tFe20: 65,
      tFe40: 48,
      iDEf20: 68,
      iDEf40: 78,
      iDEe20: 88,
      iDEe40: 53,
    },
    {
      staff: "D",
      shipKey: "MSC",
      total: 820,
      iSf20: 170,
      iSf40: 90,
      iSe20: 140,
      iSe40: 75,
      eSf20: 55,
      eSf40: 85,
      eSe20: 100,
      eSe40: 65,
      iYf20: 38,
      iYf40: 33,
      iYe20: 70,
      iYe40: 42,
      eYf20: 50,
      eYf40: 38,
      eYe20: 65,
      eYe40: 48,
      pGf20: 140,
      pGf40: 110,
      pGe20: 170,
      pGe40: 80,
      pSf20: 60,
      pSf40: 75,
      pSe20: 95,
      pSe40: 68,
      cf20: 40,
      cf40: 35,
      ce20: 50,
      ce40: 43,
      tFf20: 65,
      tFf40: 55,
      tFe20: 75,
      tFe40: 55,
      iDEf20: 80,
      iDEf40: 90,
      iDEe20: 100,
      iDEe40: 65,
    },
    {
      staff: "E",
      shipKey: "K-LINE",
      total: 780,
      iSf20: 155,
      iSf40: 85,
      iSe20: 125,
      iSe40: 65,
      eSf20: 48,
      eSf40: 78,
      eSe20: 92,
      eSe40: 58,
      iYf20: 32,
      iYf40: 28,
      iYe20: 63,
      iYe40: 38,
      eYf20: 42,
      eYf40: 34,
      eYe20: 58,
      eYe40: 42,
      pGf20: 125,
      pGf40: 95,
      pGe20: 155,
      pGe40: 72,
      pSf20: 52,
      pSf40: 68,
      pSe20: 85,
      pSe40: 60,
      cf20: 33,
      cf40: 28,
      ce20: 43,
      ce40: 37,
      tFf20: 58,
      tFf40: 48,
      tFe20: 68,
      tFe40: 50,
      iDEf20: 72,
      iDEf40: 82,
      iDEe20: 92,
      iDEe40: 58,
    },
    {
      staff: "A",
      shipKey: "HMM",
      total: 705,
      iSf20: 150,
      iSf40: 80,
      iSe20: 120,
      iSe40: 60,
      eSf20: 45,
      eSf40: 75,
      eSe20: 90,
      eSe40: 50,
      iYf20: 30,
      iYf40: 25,
      iYe20: 60,
      iYe40: 35,
      eYf20: 40,
      eYf40: 30,
      eYe20: 55,
      eYe40: 40,
      pGf20: 120,
      pGf40: 90,
      pGe20: 150,
      pGe40: 70,
      pSf20: 50,
      pSf40: 65,
      pSe20: 85,
      pSe40: 55,
      cf20: 30,
      cf40: 25,
      ce20: 40,
      ce40: 35,
      tFf20: 50,
      tFf40: 40,
      tFe20: 60,
      tFe40: 45,
      iDEf20: 70,
      iDEf40: 80,
      iDEe20: 90,
      iDEe40: 55,
    },
    {
      staff: "B",
      shipKey: "COSCO",
      total: 800,
      iSf20: 160,
      iSf40: 85,
      iSe20: 130,
      iSe40: 70,
      eSf20: 50,
      eSf40: 80,
      eSe20: 95,
      eSe40: 60,
      iYf20: 35,
      iYf40: 30,
      iYe20: 65,
      iYe40: 40,
      eYf20: 45,
      eYf40: 35,
      eYe20: 60,
      eYe40: 45,
      pGf20: 130,
      pGf40: 100,
      pGe20: 160,
      pGe40: 75,
      pSf20: 55,
      pSf40: 70,
      pSe20: 90,
      pSe40: 60,
      cf20: 35,
      cf40: 30,
      ce20: 45,
      ce40: 40,
      tFf20: 60,
      tFf40: 50,
      tFe20: 70,
      tFe40: 50,
      iDEf20: 75,
      iDEf40: 85,
      iDEe20: 95,
      iDEe40: 60,
    },
    {
      staff: "C",
      shipKey: "ONE",

      total: 750,
      iSf20: 140,
      iSf40: 70,
      iSe20: 110,
      iSe40: 65,
      eSf20: 40,
      eSf40: 70,
      eSe20: 85,
      eSe40: 55,
      iYf20: 25,
      iYf40: 20,
      iYe20: 55,
      iYe40: 30,
      eYf20: 35,
      eYf40: 28,
      eYe20: 50,
      eYe40: 38,
      pGf20: 115,
      pGf40: 85,
      pGe20: 145,
      pGe40: 68,
      pSf20: 48,
      pSf40: 62,
      pSe20: 82,
      pSe40: 53,
      cf20: 32,
      cf40: 27,
      ce20: 42,
      ce40: 33,
      tFf20: 55,
      tFf40: 45,
      tFe20: 65,
      tFe40: 48,
      iDEf20: 68,
      iDEf40: 78,
      iDEe20: 88,
      iDEe40: 53,
    },
    {
      staff: "D",
      shipKey: "MSC",

      total: 820,
      iSf20: 170,
      iSf40: 90,
      iSe20: 140,
      iSe40: 75,
      eSf20: 55,
      eSf40: 85,
      eSe20: 100,
      eSe40: 65,
      iYf20: 38,
      iYf40: 33,
      iYe20: 70,
      iYe40: 42,
      eYf20: 50,
      eYf40: 38,
      eYe20: 65,
      eYe40: 48,
      pGf20: 140,
      pGf40: 110,
      pGe20: 170,
      pGe40: 80,
      pSf20: 60,
      pSf40: 75,
      pSe20: 95,
      pSe40: 68,
      cf20: 40,
      cf40: 35,
      ce20: 50,
      ce40: 43,
      tFf20: 65,
      tFf40: 55,
      tFe20: 75,
      tFe40: 55,
      iDEf20: 80,
      iDEf40: 90,
      iDEe20: 100,
      iDEe40: 65,
    },
    {
      staff: "E",
      shipKey: "K-LINE",
      total: 780,
      iSf20: 155,
      iSf40: 85,
      iSe20: 125,
      iSe40: 65,
      eSf20: 48,
      eSf40: 78,
      eSe20: 92,
      eSe40: 58,
      iYf20: 32,
      iYf40: 28,
      iYe20: 63,
      iYe40: 38,
      eYf20: 42,
      eYf40: 34,
      eYe20: 58,
      eYe40: 42,
      pGf20: 125,
      pGf40: 95,
      pGe20: 155,
      pGe40: 72,
      pSf20: 52,
      pSf40: 68,
      pSe20: 85,
      pSe40: 60,
      cf20: 33,
      cf40: 28,
      ce20: 43,
      ce40: 37,
      tFf20: 58,
      tFf40: 48,
      tFe20: 68,
      tFe40: 50,
      iDEf20: 72,
      iDEf40: 82,
      iDEe20: 92,
      iDEe40: 58,
    },
    {
      staff: "E",
      shipKey: "K-LINE",
      total: 780,
      iSf20: 155,
      iSf40: 85,
      iSe20: 125,
      iSe40: 65,
      eSf20: 48,
      eSf40: 78,
      eSe20: 92,
      eSe40: 58,
      iYf20: 32,
      iYf40: 28,
      iYe20: 63,
      iYe40: 38,
      eYf20: 42,
      eYf40: 34,
      eYe20: 58,
      eYe40: 42,
      pGf20: 125,
      pGf40: 95,
      pGe20: 155,
      pGe40: 72,
      pSf20: 52,
      pSf40: 68,
      pSe20: 85,
      pSe40: 60,
      cf20: 33,
      cf40: 28,
      ce20: 43,
      ce40: 37,
      tFf20: 58,
      tFf40: 48,
      tFe20: 68,
      tFe40: 50,
      iDEf20: 72,
      iDEf40: 82,
      iDEe20: 92,
      iDEe40: 58,
    },
    {
      staff: "E",
      shipKey: "K-LINE",
      total: 780,
      iSf20: 155,
      iSf40: 85,
      iSe20: 125,
      iSe40: 65,
      eSf20: 48,
      eSf40: 78,
      eSe20: 92,
      eSe40: 58,
      iYf20: 32,
      iYf40: 28,
      iYe20: 63,
      iYe40: 38,
      eYf20: 42,
      eYf40: 34,
      eYe20: 58,
      eYe40: 42,
      pGf20: 125,
      pGf40: 95,
      pGe20: 155,
      pGe40: 72,
      pSf20: 52,
      pSf40: 68,
      pSe20: 85,
      pSe40: 60,
      cf20: 33,
      cf40: 28,
      ce20: 43,
      ce40: 37,
      tFf20: 58,
      tFf40: 48,
      tFe20: 68,
      tFe40: 50,
      iDEf20: 72,
      iDEf40: 82,
      iDEe20: 92,
      iDEe40: 58,
    },
    {
      staff: "E",
      shipKey: "K-LINE",
      total: 780,
      iSf20: 155,
      iSf40: 85,
      iSe20: 125,
      iSe40: 65,
      eSf20: 48,
      eSf40: 78,
      eSe20: 92,
      eSe40: 58,
      iYf20: 32,
      iYf40: 28,
      iYe20: 63,
      iYe40: 38,
      eYf20: 42,
      eYf40: 34,
      eYe20: 58,
      eYe40: 42,
      pGf20: 125,
      pGf40: 95,
      pGe20: 155,
      pGe40: 72,
      pSf20: 52,
      pSf40: 68,
      pSe20: 85,
      pSe40: 60,
      cf20: 33,
      cf40: 28,
      ce20: 43,
      ce40: 37,
      tFf20: 58,
      tFf40: 48,
      tFe20: 68,
      tFe40: 50,
      iDEf20: 72,
      iDEf40: 82,
      iDEe20: 92,
      iDEe40: 58,
    },
    {
      staff: "TỔNG",
      shipKey: "",
      total: 4155, // Tổng của tất cả các total
      iSf20: 775, // Tổng của tất cả các iSf20
      iSf40: 425, // Tổng của tất cả các iSf40
      iSe20: 625, // Tổng của tất cả các iSe20
      iSe40: 375, // Tổng của tất cả các iSe40
      eSf20: 238, // Tổng của tất cả các eSf20
      eSf40: 388, // Tổng của tất cả các eSf40
      eSe20: 462, // Tổng của tất cả các eSe20
      eSe40: 328, // Tổng của tất cả các eSe40
      iYf20: 160, // Tổng của tất cả các iYf20
      iYf40: 141, // Tổng của tất cả các iYf40
      iYe20: 323, // Tổng của tất cả các iYe20
      iYe40: 187, // Tổng của tất cả các iYe40
      eYf20: 212, // Tổng của tất cả các eYf20
      eYf40: 171, // Tổng của tất cả các eYf40
      eYe20: 323, // Tổng của tất cả các eYe20
      eYe40: 238, // Tổng của tất cả các eYe40
      pGf20: 630, // Tổng của tất cả các pGf20
      pGf40: 480, // Tổng của tất cả các pGf40
      pGe20: 780, // Tổng của tất cả các pGe20
      pGe40: 365, // Tổng của tất cả các pGe40
      pSf20: 270, // Tổng của tất cả các pSf20
      pSf40: 340, // Tổng của tất cả các pSf40
      pSe20: 437, // Tổng của tất cả các pSe20
      pSe40: 301, // Tổng của tất cả các pSe40
      cf20: 175, // Tổng của tất cả các cf20
      cf40: 145, // Tổng của tất cả các cf40
      ce20: 220, // Tổng của tất cả các ce20
      ce40: 188, // Tổng của tất cả các ce40
      tFf20: 288, // Tổng của tất cả các tFf20
      tFf40: 238, // Tổng của tất cả các tFf40
      tFe20: 338, // Tổng của tất cả các tFe20
      tFe40: 248, // Tổng của tất cả các tFe40
      iDEf20: 365, // Tổng của tất cả các iDEf20
      iDEf40: 415, // Tổng của tất cả các iDEf40
      iDEe20: 515, // Tổng của tất cả các iDEe20
      iDEe40: 318, // Tổng của tất cả các iDEe40
    },
  ]);
  const totalItem = rowData.filter((item) => item.staff !== "TỔNG");

  const pinnedBottomRowData = useMemo(() => {
    // Lọc dữ liệu có "thietbi" = "TỔNG" để pin vào đầu bảng
    return rowData.filter((row) => row.staff === "TỔNG");
  }, [rowData]);
  const convertData = (data: any) => {
    const result = [
      {
        name: "Nhập tàu",
        f20: data[0].iSf20,
        f40: data[0].iSf40,
        e20: data[0].iSe20,
        e40: data[0].iSe40,
      },
      {
        name: "Xuất tàu",
        f20: data[0].eSf20,
        f40: data[0].eSf40,
        e20: data[0].eSe20,
        e40: data[0].eSe40,
      },
      {
        name: "Nhập Bãi",
        f20: data[0].iYf20,
        f40: data[0].iYf40,
        e20: data[0].iYe20,
        e40: data[0].iYe40,
      },
      {
        name: "Xuất Bãi",
        f20: data[0].eYf20,
        f40: data[0].eYf40,
        e20: data[0].eYe20,
        e40: data[0].eYe40,
      },
      {
        name: "Pv rút ruột",
        f20: data[0].pGf20,
        f40: data[0].pGf40,
        e20: data[0].pGe20,
        e40: data[0].pGe40,
      },
      {
        name: "PV đóng hàng",
        f20: data[0].pSf20,
        f40: data[0].pSf40,
        e20: data[0].pSe20,
        e40: data[0].pSe40,
      },
      {
        name: "Dọn dẹp",
        f20: data[0].cf20,
        f40: data[0].cf40,
        e20: data[0].ce20,
        e40: data[0].ce40,
      },
      {
        name: "Chuyển giao",
        f20: data[0].tFf20,
        f40: data[0].tFf40,
        e20: data[0].tFe20,
        e40: data[0].tFe40,
      },
      {
        name: "Kiểm hóa/Hun trùng/Giám định",
        f20: data[0].iDEf20,
        f40: data[0].iDEf40,
        e20: data[0].iDEe20,
        e40: data[0].iDEe40,
      },
    ];

    return result;
  };

  const onFilterTextBoxChanged = useCallback(() => {
    gridRef.current!.api.setGridOption(
      "quickFilterText",
      (document.getElementById("filter-text-box") as HTMLInputElement).value
    );
  }, []);

  const data = convertData(pinnedBottomRowData);
  return (
    <>
      {toggleViewMode === "chart" ? (
        <>
          <div style={{ position: "relative" }}>
            {/* Chart */}
            <ResponsiveContainer width="100%" height={700}>
              <BarChart
                data={data}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="f20" fill="#8884d8" />
                <Bar dataKey="f40" fill="#82ca9d" />
                <Bar dataKey="e20" fill="#ffc658" />
                <Bar dataKey="e40" fill="#ff8042" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : toggleViewMode === "doc" ? (
        // Table
        <AgGridComponent
          rowData={totalItem}
          columnDefs={columnDefs}
          maxRowsVisible={9.3}
          columnFlex={0}
          headerHeight={36}
          gridRef={React.createRef()}
          pinnedBottomRowData={pinnedBottomRowData}
          getRowStyle={(params: any) => {
            if (params.node.rowPinned) {
              return {
                color: "red",
                fontWeight: "bold",
                fontSize: "15px",
                backgroundImage: "url('/assets/image/bg.png')",
              }; // Gán lớp CSS cho dòng "TỔNG"
            }
            if (params.data.thietbi === "TỔNG") {
              return {
                display: "none",
              };
            }
            return "";
          }}
          showSearch={false}
          inputSearchProps={{
            id: "filter-text-box",
            placeholder: ("Tìm kiếm..."),
            onInput: onFilterTextBoxChanged,
          }}
        />
      ) : null}
      {/* ToggleButton */}
      <div className="toggle-button-container">
        <div className="toggle-button gd">
          <div className="btn btn-rect" id="custom-switch">
            <input
              onClick={() => {
                const newMode = toggleViewMode === "chart" ? "doc" : "chart";
                console.log("Changing mode to: ", newMode);
                setToggleViewMode(newMode);
              }}
              type="checkbox"
              className="checkbox"
            />
            <div className="knob">
              <span>
                {toggleViewMode === "chart" ? (
                  <FaChartBar color="white" />
                ) : (
                  <GrDocumentText color="white" />
                )}
              </span>
            </div>
            <div className="btn-bg"></div>
          </div>
        </div>
      </div>
    </>
  );
};
export default TotalStaff;
