import React from 'react';
import { IconPlane, IconUser, IconCreditCard, IconBuilding, IconCar, IconClock } from '@tabler/icons-react';

const RecentActivity = () => {
  const activities = [
    {
      id: 1,
      type: 'flight',
      message: 'New flight booking #FL-2024-001',
      time: '2 minutes ago',
      icon: IconPlane,
      color: 'text-blue-600'
    },
    {
      id: 2,
      type: 'user',
      message: 'New user registration: john.doe@email.com',
      time: '15 minutes ago',
      icon: IconUser,
      color: 'text-green-600'
    },
    {
      id: 3,
      type: 'payment',
      message: 'Payment verification required for booking #HT-2024-043',
      time: '1 hour ago',
      icon: IconCreditCard,
      color: 'text-yellow-600'
    },
    {
      id: 4,
      type: 'hotel',
      message: 'Hotel booking confirmed #HT-2024-042',
      time: '2 hours ago',
      icon: IconBuilding,
      color: 'text-purple-600'
    },
    {
      id: 5,
      type: 'ride',
      message: 'Ride booking cancelled #RD-2024-078',
      time: '3 hours ago',
      icon: IconCar,
      color: 'text-red-600'
    }
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        <IconClock className="w-5 h-5 text-gray-400" />
      </div>
      
      <div className="space-y-4">
        {activities.map((activity) => {
          const Icon = activity.icon;
          return (
            <div key={activity.id} className="flex items-start space-x-3">
              <div className={`p-2 rounded-lg bg-gray-50`}>
                <Icon className={`w-4 h-4 ${activity.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                <div className="flex items-center space-x-1 mt-1">
                  <IconClock className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500">{activity.time}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <button className="w-full mt-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
        View All Activity
      </button>
    </div>
  );
};

export default RecentActivity;
