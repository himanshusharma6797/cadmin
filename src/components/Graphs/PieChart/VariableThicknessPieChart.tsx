import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
} from "recharts";

// Type definitions for the component
interface PieChartData {
  name: string;
  value: number;
  color?: string;
}

interface VariableThicknessPieChartProps {
  height?: number;
  maxOuterRadius?: number;
  innerRadius?: number;
  data: PieChartData[];
  className?: string;
}

const VariableThicknessPieChart: React.FC<VariableThicknessPieChartProps> = ({ 
  height = 300, 
  maxOuterRadius = 120,
  innerRadius = 50,
  data,
  className = ""
}) => {
  // Calculate total for percentage calculations
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const maxValue = Math.max(...data.map(item => item.value));
  const minValue = Math.min(...data.filter(item => item.value > 0).map(item => item.value));
  
  // Define gradient configurations for each segment
  const gradientConfigs = [
    { id: 'gradient0', startColor: '#7086FD', endColor: '#435097' }, // Blue gradient
    { id: 'gradient1', startColor: '#6FD195', endColor: '#00BD49' }, // Green gradient
    { id: 'gradient2', startColor: '#FFAE4C', endColor: '#D47400' }, // Orange gradient
    { id: 'gradient3', startColor: '#07DBFA', endColor: '#048194' }, // Cyan gradient
    { id: 'gradient4', startColor: '#988AFC', endColor: '#5B5296' }, // Purple gradient
    { id: 'gradient5', startColor: '#FF6B9D', endColor: '#C1558B' }, // Pink gradient
    { id: 'gradient6', startColor: '#4ECDC4', endColor: '#44A08D' }, // Teal gradient
  ];

  // Calculate thickness for each segment based on value
  const calculateThickness = (value: number) => {
    if (value === 0) return 5; // Very thin for 0 values
    const normalizedValue = (value - minValue) / (maxValue - minValue);
    const minThickness = 25;
    const maxThickness = maxOuterRadius - innerRadius;
    return minThickness + (normalizedValue * (maxThickness - minThickness));
  };

  // Create data with calculated outer radius for each segment
  const dataWithThickness = data.map((item, index) => ({
    ...item,
    outerRadius: innerRadius + calculateThickness(item.value),
    gradientId: gradientConfigs[index % gradientConfigs.length].id
  }));

  // Calculate cumulative angles for proper positioning
  let cumulativeAngle = 0;
  const segmentsWithAngles = dataWithThickness.map((item) => {
    const angle = (item.value / total) * 360;
    const segment = {
      ...item,
      startAngle: cumulativeAngle,
      endAngle: cumulativeAngle + angle
    };
    cumulativeAngle += angle;
    return segment;
  });

  const customTooltip = ({ active, payload }: TooltipProps<number, string>) => {
    if (active && payload && payload.length > 0) {
      const data_payload = payload[0].payload as PieChartData;
      const percentage = ((payload[0].value! / total) * 100).toFixed(1);
      
      return (
        <div className="customTooltip">
          <p>
            {`${data_payload.name}: ${payload[0].value} (${percentage}%)`}
          </p>
        </div>
      );
    }
    return null;
  };

  // Create legend items with gradient colors
  const legendItems = data.map((item, index) => ({
    label: item.name,
    value: item.value,
    gradientId: gradientConfigs[index % gradientConfigs.length].id,
    startColor: gradientConfigs[index % gradientConfigs.length].startColor
  }));

  return (
    <div className={`pieChartcontainer ${className}`}>
      <div className="pieChartContent DF AIC JCSB PR20 PL20">
        <div className="pieChartwrapper IStretchF" style={{ minHeight: `${height}px` }}>
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <defs>
                {gradientConfigs.map((gradient, _) => (
                  <linearGradient
                    key={gradient.id}
                    id={gradient.id}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor={gradient.startColor} />
                    <stop offset="100%" stopColor={gradient.endColor} />
                  </linearGradient>
                ))}
              </defs>
              
              {/* Render each segment with individual thickness */}
              {segmentsWithAngles.map((segment, index) => {
                const originalIndex = data.findIndex(d => d.name === segment.name);
                return (
                  <Pie
                    key={`pie-${index}`}
                    data={[segment]}
                    cx="50%"
                    cy="50%"
                    innerRadius={innerRadius}
                    outerRadius={segment.outerRadius}
                    startAngle={segment.startAngle}
                    endAngle={segment.endAngle}
                    paddingAngle={0}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell 
                      fill={`url(#${gradientConfigs[originalIndex % gradientConfigs.length].id})`}
                    />
                  </Pie>
                );
              })}
              
              <Tooltip content={customTooltip} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* Legend Section */}
        <div className="pieChartlegend IStretchF">
          <div className="legendItems">
            {legendItems.map((item, index) => (
              <div key={index} className="legendItem DF AIC JCSB FG20 MB5">
                <div className="legendItemContent">
                  <div 
                    className="legendColorIndicator"
                    style={{ 
                      background: `linear-gradient(135deg, ${gradientConfigs[index % gradientConfigs.length].startColor}, ${gradientConfigs[index % gradientConfigs.length].endColor})`
                    }}
                  />
                  <span className="legendLabel">{item.label}</span>
                </div>
                <span className="legendValue">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VariableThicknessPieChart;