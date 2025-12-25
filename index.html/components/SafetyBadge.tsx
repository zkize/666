
import React from 'react';
import { SafetyLevel } from '../types';

interface SafetyBadgeProps {
  level: SafetyLevel;
}

export const SafetyBadge: React.FC<SafetyBadgeProps> = ({ level }) => {
  const configs = {
    [SafetyLevel.I]: {
      color: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
      label: 'I级 - 轻微'
    },
    [SafetyLevel.II]: {
      color: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      label: 'II级 - 中等'
    },
    [SafetyLevel.III]: {
      color: 'bg-red-500/20 text-red-400 border-red-500/30',
      label: 'III级 - 严重'
    }
  };

  const config = configs[level];

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
      {config.label}
    </span>
  );
};
