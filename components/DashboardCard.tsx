import React from 'react';
import { LucideIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  className?: string;
  description?: string;
}

export function DashboardCard({ title, value, icon: Icon, className, description }: DashboardCardProps) {
  return (
    <div className={twMerge("bg-white p-6 rounded-lg shadow-md border border-gray-100", className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {description && <p className="text-xs text-gray-400 mt-1">{description}</p>}
        </div>
        {Icon && <Icon className="w-8 h-8 text-blue-500 opacity-80" />}
      </div>
    </div>
  );
}
