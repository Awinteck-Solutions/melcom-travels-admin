import React from 'react';
import { IconTrendingUp, IconTrendingDown } from '@tabler/icons-react';

const StatsCard = ({ 
  title, 
  value, 
  subtitle, 
  trend, 
  trendValue, 
  icon: Icon, 
  iconColor = 'text-blue-600',
  bgColor = 'bg-blue-50'
}) => {
  const isPositiveTrend = trend === 'up';
  
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-3 md:mb-4">
        <h3 className="text-xs md:text-sm font-medium text-gray-600">{title}</h3>
        <div className={`p-2 rounded-lg ${bgColor}`}>
          <Icon className={`w-4 h-4 md:w-5 md:h-5 ${iconColor}`} />
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="text-base md:text-lg font-bold text-gray-900">{value}</div>
        {/* <p className="text-sm text-gray-500">{subtitle}</p> */}
        
        {/* {trend && (
          <div className={`flex items-center space-x-1 text-sm ${
            isPositiveTrend ? 'text-green-600' : 'text-red-600'
          }`}>
            {isPositiveTrend ? (
              <IconTrendingUp className="w-4 h-4" />
            ) : (
              <IconTrendingDown className="w-4 h-4" />
            )}
            <span>{trendValue}</span>
          </div>
        )} */}
      </div>
    </div>
  );
};

export default StatsCard;
