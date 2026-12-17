"use client";

import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

type DecadeGrossRow = {
  decade: number;
  sum_total_gross: number | string | null;
};

const colors = [
  "#40565b",
  "#728a83",
  "#b7774f",
  "#a86e68",
  "#89949a",
  "#b3a17f",
  "#6d7f68",
  "#9a8274",
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const chartOptions: ChartOptions<"doughnut"> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "58%",
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        color: "#73788b",
        padding: 14,
        usePointStyle: true,
        pointStyle: "circle",
      },
    },
    tooltip: {
      callbacks: {
        label: (context) =>
          ` ${context.label}: ${currency.format(context.parsed)}`,
      },
    },
  },
};

export function DoughnutChart03() {
  const [data, setData] = useState<ChartData<"doughnut">>({
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: colors,
        borderColor: "#fff",
        borderWidth: 3,
      },
    ],
  });
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        const response = await fetch("/api/graph03", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to fetch decade grossing data.");
        }

        const rows: DecadeGrossRow[] = await response.json();
        setData({
          labels: rows.map((row) => `${row.decade}s`),
          datasets: [
            {
              data: rows.map((row) => Number(row.sum_total_gross) || 0),
              backgroundColor: colors,
              borderColor: "#fff",
              borderWidth: 3,
            },
          ],
        });
        setStatus("ready");
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setStatus("error");
      }
    }

    void fetchData();
    return () => controller.abort();
  }, []);

  if (status !== "ready" || !data.labels?.length) {
    return (
      <div className={`chart-message${status === "error" ? " chart-error" : ""}`} role={status === "error" ? "alert" : "status"}>
        {status === "loading"
          ? "กำลังโหลดข้อมูล..."
          : status === "error"
            ? "โหลดข้อมูลกราฟไม่สำเร็จ"
            : "ไม่มีข้อมูล"}
      </div>
    );
  }

  return <Doughnut data={data} options={chartOptions} />;
}
