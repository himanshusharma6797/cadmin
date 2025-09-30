import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
  TooltipProps,
} from "recharts";
import { CATypeData } from "@/interfaces/dashboard";

interface VerticalBarChartProps {
  data: CATypeData[];
  className?: string;
}

// Color palette for bars
// const barCOLORS = [
//   "#3B82F6", // Blue
//   "#10B981", // Green
//   "#F59E0B", // Yellow
//   "#EF4444", // Red
//   "#8B5CF6", // Purple
//   "#06B6D4", // Cyan
//   "#F97316", // Orange
//   "#84CC16", // Lime
//   "#EC4899", // Pink
//   "#6B7280", // Gray
//   "#14B8A6", // Teal
//   "#F472B6", // Pink Light
//   "#A78BFA", // Purple Light
//   "#34D399", // Green Light
//   "#FBBF24", // Yellow Light
//   "#FB7185", // Rose
//   "#60A5FA", // Blue Light
//   "#4ADE80", // Green Bright
//   "#FACC15", // Yellow Bright
//   "#F87171", // Red Light
// ];

const customTooltip = ({
  active,
  payload,
  label,
}: TooltipProps<number, string>) => {
  if (active && payload && payload.length > 0) {
    return (
      <div className="customTooltip">
        <p>{`${label}: ${payload[0].value}`}</p>
      </div>
    );
  }
  return null;
};

const VerticalBarChart: React.FC<VerticalBarChartProps> = ({
  data,
  className = "",
}) => {
  return (
    <div className={`w-full h-full ${className}`}>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart
          className="barChart"
          style={{
            wordWrap: "normal",
          }}
          layout="vertical"
          data={data}
          margin={{ right: 60, left: 10, top: 10, bottom: 10 }}
        >
          <XAxis type="number" tick={false} axisLine={false} tickLine={false} />
          <YAxis
            interval={0}
            width={135}
            tickLine={false}
            axisLine={false}
            dataKey="name"
            type="category"
            tick={{
              fontSize: 12,
              fill: "#9CA3AF",
              // fontFamily:
              //   "THICCCBOI, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            }}
          />
          <Tooltip
            content={customTooltip}
            cursor={{ fill: "rgba(255, 255, 255, 0.1)" }}
            wrapperStyle={{
              outline: "none",
              zIndex: 1000,
            }}
          />
          <Bar
            radius={[0, 10, 10, 0]}
            style={{ wordWrap: "normal", padding: 4 }}
            isAnimationActive={true} // Enable animation
            animationBegin={0} // Start immediately
            animationDuration={2000} // 2 second duration
            animationEasing="ease-in" // Ease-in effect
            dataKey="Value"
            fill="#8884d8"
            barSize={10}
            strokeWidth={0}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                // fill={barCOLORS[index % barCOLORS.length]}
              />
            ))}
            <LabelList
              dataKey="label"
              position="right"
              style={{
                fill: "white",
                // fontWeight: "bold",
                fontSize: "14px",
                // fontFamily:
                //   "THICCCBOI, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              }}
              formatter={(value: number) => value.toFixed(0)} // Format numbers
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Bottom label */}
      <div className="DF AIC JCC MB20 MT-20">
        <span className="legendValue">Number of corporate actions</span>
      </div>
    </div>
  );
};

export default VerticalBarChart;
