// c:\Users\hp\Desktop\S2creation\frontend\src\components\shared\Chart.jsx
import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Common options for dark theme
const commonOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: '#E2E8F0' }
    },
    tooltip: {
      backgroundColor: '#13132A',
      titleColor: '#fff',
      bodyColor: '#E2E8F0',
      borderColor: '#2A2A4A',
      borderWidth: 1
    }
  },
  scales: {
    x: {
      grid: { color: 'rgba(42, 42, 74, 0.5)' },
      ticks: { color: '#94A3B8' }
    },
    y: {
      grid: { color: 'rgba(42, 42, 74, 0.5)' },
      ticks: { color: '#94A3B8' }
    }
  }
};

export const LineChart = ({ data, options = {} }) => {
  return <Line data={data} options={{ ...commonOptions, ...options }} />;
};

export const BarChart = ({ data, options = {} }) => {
  return <Bar data={data} options={{ ...commonOptions, ...options }} />;
};

export const DoughnutChart = ({ data, options = {} }) => {
  const pieOptions = {
    ...commonOptions,
    scales: {}, // Remove scales for doughnut
    cutout: '70%'
  };
  return <Doughnut data={data} options={{ ...pieOptions, ...options }} />;
};
