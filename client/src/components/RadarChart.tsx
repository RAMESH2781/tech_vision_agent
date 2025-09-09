import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface RadarChartProps {
  data: {
    feasibility: number;
    marketAdoption: number;
    risk: number;
    investmentActivity: number;
    rdActivity: number;
  };
  className?: string;
}

export default function RadarChart({ data, className = "" }: RadarChartProps) {
  const [animatedData, setAnimatedData] = useState({
    feasibility: 0,
    marketAdoption: 0,
    risk: 0,
    investmentActivity: 0,
    rdActivity: 0,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedData(data);
    }, 500);
    return () => clearTimeout(timer);
  }, [data]);

  const size = 280;
  const center = size / 2;
  const maxRadius = center - 40;
  const numLevels = 5;

  const axes = [
    { label: "Feasibility", angle: 0, value: animatedData.feasibility },
    { label: "Market Adoption", angle: 72, value: animatedData.marketAdoption },
    { label: "Risk (Inverted)", angle: 144, value: 100 - animatedData.risk },
    { label: "Investment Activity", angle: 216, value: animatedData.investmentActivity },
    { label: "R&D Activity", angle: 288, value: animatedData.rdActivity },
  ];

  const getPointOnCircle = (angle: number, radius: number) => {
    const radian = (angle - 90) * (Math.PI / 180);
    return {
      x: center + radius * Math.cos(radian),
      y: center + radius * Math.sin(radian),
    };
  };

  const radarPoints = axes.map(axis => {
    const radius = (axis.value / 100) * maxRadius;
    return getPointOnCircle(axis.angle, radius);
  });

  const pathData = radarPoints.map((point, index) => 
    `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
  ).join(' ') + ' Z';

  return (
    <div className={`flex items-center justify-center ${className}`} data-testid="radar-chart">
      <svg width={size} height={size} className="overflow-visible">
        {/* Background circles */}
        {Array.from({ length: numLevels }).map((_, level) => {
          const radius = ((level + 1) / numLevels) * maxRadius;
          return (
            <motion.circle
              key={level}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth="1"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.3, scale: 1 }}
              transition={{ delay: level * 0.1, duration: 0.5 }}
            />
          );
        })}

        {/* Axis lines */}
        {axes.map((axis, index) => {
          const endPoint = getPointOnCircle(axis.angle, maxRadius);
          return (
            <motion.line
              key={index}
              x1={center}
              y1={center}
              x2={endPoint.x}
              y2={endPoint.y}
              stroke="hsl(var(--border))"
              strokeWidth="1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
            />
          );
        })}

        {/* Data area */}
        <motion.path
          d={pathData}
          fill="hsl(238.7 83.5% 66.7% / 0.2)"
          stroke="hsl(238.7 83.5% 66.7%)"
          strokeWidth="2"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8, ease: "easeOut" }}
        />

        {/* Data points */}
        {radarPoints.map((point, index) => (
          <motion.circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="4"
            fill="hsl(238.7 83.5% 66.7%)"
            stroke="white"
            strokeWidth="2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1.5 + index * 0.1, type: "spring", stiffness: 400 }}
            className="drop-shadow-sm"
          />
        ))}

        {/* Axis labels */}
        {axes.map((axis, index) => {
          const labelPoint = getPointOnCircle(axis.angle, maxRadius + 25);
          return (
            <motion.text
              key={index}
              x={labelPoint.x}
              y={labelPoint.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-xs font-medium fill-current text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 + index * 0.1, duration: 0.3 }}
            >
              {axis.label}
            </motion.text>
          );
        })}
      </svg>
    </div>
  );
}