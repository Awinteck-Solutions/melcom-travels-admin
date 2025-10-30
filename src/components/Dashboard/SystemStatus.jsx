import React from 'react';
import { IconCheck, IconAlertTriangle, IconX } from '@tabler/icons-react';

const SystemStatus = () => {
  const systems = [
    {
      name: 'Payment Gateway',
      uptime: '99.9%',
      status: 'operational',
      icon: IconCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      name: 'Booking System',
      uptime: '99.8%',
      status: 'operational',
      icon: IconCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      name: 'Email Service',
      uptime: '98.5%',
      status: 'degraded',
      icon: IconAlertTriangle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      name: 'SMS Notifications',
      uptime: '99.7%',
      status: 'operational',
      icon: IconCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    }
  ];

  const getStatusText = (status) => {
    switch (status) {
      case 'operational':
        return 'Operational';
      case 'degraded':
        return 'Degraded';
      case 'down':
        return 'Down';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
      
      <div className="space-y-4">
        {systems.map((system, index) => {
          const Icon = system.icon;
          return (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${system.bgColor}`}>
                  <Icon className={`w-4 h-4 ${system.color}`} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{system.name}</p>
                  <p className="text-sm text-gray-500">Uptime: {system.uptime}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                system.status === 'operational' 
                  ? 'bg-green-100 text-green-800'
                  : system.status === 'degraded'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {getStatusText(system.status)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SystemStatus;
