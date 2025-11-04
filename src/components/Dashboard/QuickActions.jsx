import React from 'react';
import { IconPlane, IconUsers, IconChartBar, IconMessage } from '@tabler/icons-react';

const QuickActions = () => {
  const actions = [
    // {
    //   title: 'New Flight Booking',
    //   description: 'Create a new flight reservation',
    //   icon: IconPlane,
    //   color: 'text-blue-600',
    //   bgColor: 'bg-blue-50'
    // },
    {
      title: 'Add Admin User',
      description: 'Create new administrator account',
      icon: IconUsers,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'View Reports',
      description: 'Access analytics and reports',
      icon: IconChartBar,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Support Messages',
      description: 'Review customer inquiries',
      icon: IconMessage,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      <div className="space-y-2">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              className="flex items-center space-x-4 p-4 rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all text-left"
            >
              <div className={`p-3 rounded-lg ${action.bgColor}`}>
                <Icon className={`w-6 h-6 ${action.color}`} />
              </div>
              <div>
                <h4 className="font-medium text-gray-900">{action.title}</h4>
                <p className="text-sm text-gray-500">{action.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
