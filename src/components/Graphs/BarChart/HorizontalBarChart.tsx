import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  TooltipProps,
  CartesianGrid,
} from "recharts";

interface SuccessData {
  name: string;
  Value: number;
}

interface HorizontalBarChartProps {
  data: SuccessData[];
  className?: string;
}

const CustomBarLabel: React.FC<any> = (props) => {
  const { x, y, width, value } = props;
  return (
    <text
      x={x + width / 2}
      y={y - 10}
      fill="white"
      textAnchor="middle"
      fontSize="14px"
      fontWeight="500"
    >
      {value}
    </text>
  );
};

const customTooltip = ({
  active,
  payload,
  label,
}: TooltipProps<number, string>) => {
  if (active && payload && payload.length > 0) {
    return (
      <div 
        className="customTooltip"
      >
        <p>
          {`${label}: ${payload[0].value}`}
        </p>
      </div>
    );
  }
  return null;
};

const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({
  data,
  className = "",
}) => {
  return (
    <div className={`w-full h-full ${className}`}>
      
      <ResponsiveContainer width="100%" height={284}>
        <BarChart
          className="barChart"
          margin={{ top: 30, right: 20, left: 0, bottom: 0 }}
          data={data}
          barCategoryGap={"20%"}
        >
          <CartesianGrid
            strokeDasharray="2 2"
            stroke="#4B5563"
            strokeOpacity={0.6}
            horizontal={true}
            vertical={false}
          />
          <XAxis
            tickLine={false}
            axisLine={false}
            dataKey="name"
            type="category"
            interval={0}
            height={70}
            tick={{
              width: 120,
              fontSize: 12,
              fill: "#9CA3AF",
            }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{
              fontSize: 12,
              fill: "#9CA3AF",
            }}
          />
          <Tooltip 
            content={customTooltip}
            cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }}
            wrapperStyle={{
              outline: 'none',
              zIndex: 1000
            }}
          />
          <Bar
            radius={[0, 0, 0, 0]}
            isAnimationActive={true} // Enable animation
            animationBegin={0} // Start immediately
            animationDuration={2000} // 2 second duration
            animationEasing="ease-in" // Ease-in effect
            label={<CustomBarLabel />}
            dataKey="Value"
            fill="#10B981"
            barSize={120}
            strokeWidth={0}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HorizontalBarChart;
