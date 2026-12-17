"use client";

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type TopYearRow = {
  release_year: number;
  sum_total_gross: number | string | null;
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const chartOptions: ChartOptions<"bar"> = {
  responsive: true,
  maintainAspectRatio: false,
  indexAxis: "y",
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context) => ` ${currency.format(context.parsed.x ?? 0)}`,
      },
    },
  },
  scales: {
    x: {
      beginAtZero: true,
      grid: { color: "#edf0f5" },
      border: { display: false },
      ticks: {
        color: "#8a8fa3",
        callback: (value) => `$${(Number(value) / 1_000_000_000).toFixed(1)}B`,
      },
    },
    y: {
      grid: { display: false },
      border: { display: false },
      ticks: { color: "#73788b" },
    },
  },
};

export function BarChart02() {
  const [data, setData] = useState<ChartData<"bar">>({
    labels: [],
    datasets: [
      {
        label: "รายได้รวม",
        data: [],
        backgroundColor: (context) =>
          context.dataIndex === 0 ? "#b7774f" : "#60767a",
        borderRadius: 4,
        maxBarThickness: 24,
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
        const response = await fetch("/api/graph02", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to fetch top grossing years.");
        }

        const rows: TopYearRow[] = await response.json();
        setData({
          labels: rows.map((row) => String(row.release_year)),
          datasets: [
            {
              label: "รายได้รวม",
              data: rows.map((row) => Number(row.sum_total_gross) || 0),
              backgroundColor: (context) =>
                context.dataIndex === 0 ? "#b7774f" : "#60767a",
              borderRadius: 4,
              maxBarThickness: 24,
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

  return <Bar data={data} options={chartOptions} />;
}
