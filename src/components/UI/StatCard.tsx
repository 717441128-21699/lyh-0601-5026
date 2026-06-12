import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  trend?: number;
  color: 'primary' | 'health' | 'warning' | 'danger' | 'info';
  subtitle?: string;
}

const colorClasses = {
  primary: 'from-primary-500 to-primary-600',
  health: 'from-health-400 to-health-600',
  warning: 'from-warning-400 to-warning-500',
  danger: 'from-danger-400 to-danger-500',
  info: 'from-primary-400 to-primary-600',
};

const bgClasses = {
  primary: 'bg-primary-50',
  health: 'bg-health-50',
  warning: 'bg-warning-50',
  danger: 'bg-danger-50',
  info: 'bg-primary-50',
};

const iconBgClasses = {
  primary: 'bg-primary-100 text-primary-600',
  health: 'bg-health-100 text-health-600',
  warning: 'bg-warning-100 text-warning-600',
  danger: 'bg-danger-100 text-danger-600',
  info: 'bg-primary-100 text-primary-600',
};

export const StatCard: React.FC<StatCardProps> = ({
  icon: Icon,
  title,
  value,
  trend,
  color,
  subtitle,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card p-5 hover:shadow-lg transition-shadow duration-300"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mb-2">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-400">{subtitle}</p>
          )}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${trend >= 0 ? 'text-health-600' : 'text-danger-600'}`}>
              {trend >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span>{Math.abs(trend)}% 较昨日</span>
            </div>
          )}
        </div>
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shadow-lg`}>
          <Icon size={28} className="text-white" />
        </div>
      </div>
    </motion.div>
  );
};
