import React from 'react';

const ChartCard = ({ title, children, className = '', headerContent }) => {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-4 md:p-6 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 mb-4">
        <h3 className="text-base md:text-lg font-semibold text-gray-900">{title}</h3>
        {headerContent && <div className="w-full sm:w-auto">{headerContent}</div>}
      </div>
      <div className="h-64">
        {children}
      </div>
    </div>
  );
};

export default ChartCard;
