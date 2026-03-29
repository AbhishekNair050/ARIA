import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

export function AnimatedNumber({ value, duration = 1000, format = 'number', prefix = '', suffix = '' }) {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValue = useRef(0);
  
  useEffect(() => {
    const startValue = prevValue.current;
    const endValue = typeof value === 'number' ? value : parseFloat(value) || 0;
    const startTime = Date.now();
    
    const animate = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (endValue - startValue) * easeProgress;
      
      setDisplayValue(currentValue);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        prevValue.current = endValue;
      }
    };
    
    requestAnimationFrame(animate);
  }, [value, duration]);
  
  const formatValue = (val) => {
    switch (format) {
      case 'currency':
        if (val >= 1000000) return `${prefix}${(val / 1000000).toFixed(1)}M${suffix}`;
        if (val >= 1000) return `${prefix}${(val / 1000).toFixed(0)}K${suffix}`;
        return `${prefix}${val.toFixed(0)}${suffix}`;
      case 'percent':
        return `${prefix}${val.toFixed(0)}%${suffix}`;
      case 'decimal':
        return `${prefix}${val.toFixed(1)}${suffix}`;
      default:
        return `${prefix}${Math.round(val)}${suffix}`;
    }
  };
  
  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="tabular-nums"
    >
      {formatValue(displayValue)}
    </motion.span>
  );
}

export function ProgressRing({ 
  progress, 
  size = 60, 
  strokeWidth = 6, 
  color = '#4f46e5',
  trackColor,
  showLabel = true,
  label,
  className = ''
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;
  
  const getColor = () => {
    if (typeof color === 'string' && color.startsWith('#')) return color;
    if (progress >= 70) return '#ef4444';
    if (progress >= 50) return '#f59e0b';
    if (progress >= 30) return '#eab308';
    return '#22c55e';
  };

  // Default track color with dark mode support
  const defaultTrackColor = trackColor || '#e2e8f0';

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={defaultTrackColor}
          strokeWidth={strokeWidth}
          className="dark:opacity-30"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {label ?? `${Math.round(progress)}%`}
          </span>
        </div>
      )}
    </div>
  );
}

export function Sparkline({ data, width = 80, height = 24, color = '#4f46e5', fillOpacity = 0.1 }) {
  if (!data || data.length < 2) return null;
  
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height * 0.8 - height * 0.1;
    return `${x},${y}`;
  }).join(' ');
  
  const areaPoints = `0,${height} ${points} ${width},${height}`;
  
  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={`sparkline-gradient-${color.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity={fillOpacity * 2} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <motion.polygon
        points={areaPoints}
        fill={`url(#sparkline-gradient-${color.replace('#', '')})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      />
      <motion.polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
      <motion.circle
        cx={width}
        cy={height - ((data[data.length - 1] - min) / range) * height * 0.8 - height * 0.1}
        r={3}
        fill={color}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.6 }}
      />
    </svg>
  );
}
