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
    { label: 'Apr', value: 20 },
    { label: 'May', value: 220 },
    { label: 'Jun', value: 250 }
  ];

  const revenueData = [
    { label: 'Jan', value: 200 },
    { label: 'Feb', value: 2500 },
    { label: 'Mar', value: 3000 },
    { label: 'Apr', value: 3500 },
    { label: 'May', value: 4000 },
    { label: 'Jun', value: 4500 }
  ];

  const bookingDistributionData = [
    { label: 'Flights', value: 45 },
    { label: 'Hotels', value: 30 },
    { label: 'Rides', value: 25 }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6l gap-6">
        <StatsCard
          title="Flight Bookings"
          value="3"
          subtitle="0 completed this month"
          trend="up"
          trendValue="+12% from last month"
          icon={IconPlane}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
        />
        {/* <StatsCard
          title="Hotel Bookings"
          value="892"
          subtitle="156 completed this month"
          trend="up"
          trendValue="+8% from last month"
          icon={IconBuilding}
          iconColor="text-green-600"
          bgColor="bg-green-50"
        /> */}
        {/* <StatsCard
          title="Ride Bookings"
          value="567"
          subtitle="89 completed this month"
          trend="down"
          trendValue="-3% from last month"
          icon={IconCar}
          iconColor="text-purple-600"
          bgColor="bg-purple-50"
        /> */}
        <StatsCard
          title="Total Users"
          value="4"
          subtitle="4 new users this month"
          trend="up"
          trendValue="+1% from last month"
          icon={IconUsers}
          iconColor="text-orange-600"
          bgColor="bg-orange-50"
        />
        <StatsCard
          title="Revenue"
          value="GH₵ 0.00"
          subtitle="From all bookings"
          trend="up"
          trendValue="+1% from last month"
          icon={IconCurrencyDollar}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <StatsCard
          title="Admin Accounts"
          value="4"
          subtitle="Active admin users"
          trend="neutral"
          trendValue="No change"
          icon={IconUserCheck}
          iconColor="text-gray-600"
          bgColor="bg-gray-50"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 gap-6 py-10">
        <ChartCard title="Monthly Bookings">
          <SimpleChart data={monthlyBookingsData} type="line" />
        </ChartCard>
        
        <ChartCard title="Revenue Trend">
          <div className="h-full flex flex-col">
            <SimpleChart data={revenueData} type="line" className="flex-1" />
            <div className="mt-7 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Average Monthly</p>
                <p className="text-lg font-semibold text-gray-900">GH₵ 5.00</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-green-600">+18% Growth</p>
              </div>
            </div>
          </div>
        </ChartCard>
        
        {/* <ChartCard title="Booking Distribution">
          <SimpleChart data={bookingDistributionData} type="pie" />
        </ChartCard> */}
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickActions />
        <RecentActivity />
      </div>
    </div>
  );
};

export default Dashboard;
