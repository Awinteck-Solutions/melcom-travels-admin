import React from 'react';
import StatsCard from '../components/Dashboard/StatsCard';
import ChartCard from '../components/Dashboard/ChartCard';
import SimpleChart from '../components/Dashboard/SimpleChart';
import QuickActions from '../components/Dashboard/QuickActions';
import RecentActivity from '../components/Dashboard/RecentActivity';
import SystemStatus from '../components/Dashboard/SystemStatus';
import { 
  IconPlane, 
  IconBuilding, 
  IconCar, 
  IconUsers, 
  IconCurrencyDollar, 
  IconUserCheck 
} from '@tabler/icons-react';

const Dashboard = () => {
  // Sample data for charts
  const monthlyBookingsData = [
    { label: 'Jan', value: 120 },
    { label: 'Feb', value: 150 },
    { label: 'Mar', value: 180 },
    { label: 'Apr', value: 200 },
    { label: 'May', value: 220 },
    { label: 'Jun', value: 250 }
  ];

  const revenueData = [
    { label: 'Jan', value: 20000 },
    { label: 'Feb', value: 25000 },
    { label: 'Mar', value: 30000 },
    { label: 'Apr', value: 35000 },
    { label: 'May', value: 40000 },
    { label: 'Jun', value: 45000 }
  ];

  const bookingDistributionData = [
    { label: 'Flights', value: 45 },
    { label: 'Hotels', value: 30 },
    { label: 'Rides', value: 25 }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6l gap-6">
        <StatsCard
          title="Flight Bookings"
          value="1,234"
          subtitle="234 completed this month"
          trend="up"
          trendValue="+12% from last month"
          icon={IconPlane}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatsCard
          title="Hotel Bookings"
          value="892"
          subtitle="156 completed this month"
          trend="up"
          trendValue="+8% from last month"
          icon={IconBuilding}
          iconColor="text-green-600"
          bgColor="bg-green-50"
        />
        <StatsCard
          title="Ride Bookings"
          value="567"
          subtitle="89 completed this month"
          trend="down"
          trendValue="-3% from last month"
          icon={IconCar}
          iconColor="text-purple-600"
          bgColor="bg-purple-50"
        />
        <StatsCard
          title="Total Users"
          value="4,567"
          subtitle="234 new users this month"
          trend="up"
          trendValue="+15% from last month"
          icon={IconUsers}
          iconColor="text-orange-600"
          bgColor="bg-orange-50"
        />
        <StatsCard
          title="Revenue"
          value="$45,231"
          subtitle="From all bookings"
          trend="up"
          trendValue="+22% from last month"
          icon={IconCurrencyDollar}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <StatsCard
          title="Admin Accounts"
          value="12"
          subtitle="Active admin users"
          trend="neutral"
          trendValue="No change"
          icon={IconUserCheck}
          iconColor="text-gray-600"
          bgColor="bg-gray-50"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <ChartCard title="Monthly Bookings">
          <SimpleChart data={monthlyBookingsData} type="line" />
        </ChartCard>
        
        <ChartCard title="Revenue Trend">
          <div className="h-full flex flex-col">
            <SimpleChart data={revenueData} type="line" className="flex-1" />
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Average Monthly</p>
                <p className="text-lg font-semibold text-gray-900">$55,620</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-green-600">+18% Growth</p>
              </div>
            </div>
          </div>
        </ChartCard>
        
        <ChartCard title="Booking Distribution">
          <SimpleChart data={bookingDistributionData} type="pie" />
        </ChartCard>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <QuickActions />
        <RecentActivity />
        <SystemStatus />
      </div>
    </div>
  );
};

export default Dashboard;
