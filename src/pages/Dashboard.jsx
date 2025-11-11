import React, { useState, useEffect, useCallback } from 'react';
import StatsCard from '../components/Dashboard/StatsCard';
import ChartCard from '../components/Dashboard/ChartCard';
import SimpleChart from '../components/Dashboard/SimpleChart';
import QuickActions from '../components/Dashboard/QuickActions';
import RecentActivity from '../components/Dashboard/RecentActivity';
import SystemStatus from '../components/Dashboard/SystemStatus';
import { useGlobalContext } from '../context/GlobalContext';
import { getDashboardOverview, getUserSignupsGraph, getCheckoutBookingsGraph } from '../Features/Auth/services/auth.service';
import { 
  IconPlane, 
  IconBuilding, 
  IconCar, 
  IconUsers, 
  IconCurrencyDollar, 
  IconUserCheck,
  IconLoader2
} from '@tabler/icons-react';

const Dashboard = () => {
  const { token } = useGlobalContext();
  const [dashboardData, setDashboardData] = useState({
    totalPaidBookings: 0,
    totalUsers: 0,
    revenue: {
      total: 0,
      currency: 'GHS'
    },
    adminAccounts: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userSignupsData, setUserSignupsData] = useState([]);
  const [bookingsData, setBookingsData] = useState([]);
  const [loadingGraphs, setLoadingGraphs] = useState(false);
  const [selectedBookingsPeriod, setSelectedBookingsPeriod] = useState('6m');

  // Format currency
  const formatCurrency = (amount, currency = 'GHS') => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: currency || 'GHS'
    }).format(amount);
  };

  // Fetch dashboard overview
  const fetchDashboardOverview = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await getDashboardOverview(token);

      if (response.status) {
        const data = response.data || {};
        setDashboardData({
          totalPaidBookings: data.totalPaidBookings || 0,
          totalUsers: data.totalUsers || 0,
          revenue: data.revenue || {
            total: 0,
            currency: 'GHS'
          },
          adminAccounts: data.adminAccounts || 0
        });
      } else {
        setError(response.message || 'Failed to fetch dashboard overview');
      }
    } catch (err) {
      console.error('Error fetching dashboard overview:', err);
      setError('An error occurred while fetching dashboard overview');
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Get date range based on period
  const getDateRange = (period = '6m') => {
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '6m':
        startDate.setMonth(startDate.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 6);
    }
    
    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    };
  };

  // Fetch user signups graph
  const fetchUserSignupsGraph = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingGraphs(true);
      const { startDate, endDate } = getDateRange();
      const response = await getUserSignupsGraph(token, startDate, endDate);

      if (response.status) {
        const data = response.data || [];
        // Transform API data to chart format: [{ count, monthLabel }] -> [{ label, value }]
        const transformedData = data.map(item => ({
          label: item.monthLabel || `${item.year}-${String(item.month).padStart(2, '0')}`,
          value: item.count || 0
        }));
        setUserSignupsData(transformedData);
      } else {
        console.error('Failed to fetch user signups graph:', response.message);
      }
    } catch (err) {
      console.error('Error fetching user signups graph:', err);
    } finally {
      setLoadingGraphs(false);
    }
  }, [token]);

  // Fetch checkout bookings graph
  const fetchCheckoutBookingsGraph = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingGraphs(true);
      const { startDate, endDate } = getDateRange(selectedBookingsPeriod);
      const response = await getCheckoutBookingsGraph(token, startDate, endDate);

      if (response.status) {
        const data = response.data || [];
        // Transform API data to chart format: [{ monthLabel, paid, pending, failed }] -> [{ label, paid, pending, failed }]
        // Include all three statuses for multi-line chart
        const transformedData = data.map(item => ({
          label: item.monthLabel || `${item.year}-${String(item.month).padStart(2, '0')}`,
          paid: item.paid || 0,
          pending: item.pending || 0,
          failed: item.failed || 0
        }));
        setBookingsData(transformedData);
      } else {
        console.error('Failed to fetch checkout bookings graph:', response.message);
      }
    } catch (err) {
      console.error('Error fetching checkout bookings graph:', err);
    } finally {
      setLoadingGraphs(false);
    }
  }, [token, selectedBookingsPeriod]);

  useEffect(() => {
    if (token) {
      fetchDashboardOverview();
      fetchUserSignupsGraph();
      fetchCheckoutBookingsGraph();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 md:py-12 px-4">
        <IconLoader2 className="w-6 h-6 md:w-8 md:h-8 text-blue-600 animate-spin" />
        <span className="ml-2 md:ml-3 text-sm md:text-base text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-800 border border-red-200 p-3 md:p-4 rounded-lg mx-4 md:mx-0">
        <p className="text-sm md:text-base">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6 md:px-0">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatsCard
          title="Flight Bookings"
          value={dashboardData.totalPaidBookings.toString()}
          subtitle="Paid bookings"
          trend="up"
          trendValue=""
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
          value={dashboardData.totalUsers.toString()}
          subtitle="Total registered users"
          trend="up"
          trendValue=""
          icon={IconUsers}
          iconColor="text-orange-600"
          bgColor="bg-orange-50"
        />
        <StatsCard
          title="Revenue"
          value={formatCurrency(dashboardData.revenue.total, dashboardData.revenue.currency)}
          subtitle="From all bookings"
          trend="up"
          trendValue=""
          icon={IconCurrencyDollar}
          iconColor="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <StatsCard
          title="Admin Accounts"
          value={dashboardData.adminAccounts.toString()}
          subtitle="Active admin users"
          trend="neutral"
          trendValue=""
          icon={IconUserCheck}
          iconColor="text-gray-600"
          bgColor="bg-gray-50"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 py-4 md:py-10">
       
        
        <ChartCard 
          title="Monthly Bookings"
          headerContent={
            <select
              value={selectedBookingsPeriod}
              onChange={(e) => setSelectedBookingsPeriod(e.target.value)}
              className="w-full sm:w-auto bg-gray-50 text-gray-700 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="6m">Last 6 Months</option>
              <option value="1y">Last Year</option>
            </select>
          }
        >
          {loadingGraphs ? (
            <div className="flex items-center justify-center h-full py-8">
              <IconLoader2 className="w-6 h-6 text-blue-600 animate-spin" />
              <span className="ml-2 text-gray-600">Loading...</span>
            </div>
          ) : bookingsData.length > 0 ? (
            <div className="h-full flex flex-col">
              <SimpleChart 
                data={bookingsData} 
                type="line" 
                className="flex-1"
                lines={[
                  { dataKey: 'paid', name: 'Paid', stroke: '#10B981' },
                  { dataKey: 'pending', name: 'Pending', stroke: '#F59E0B' },
                  { dataKey: 'failed', name: 'Failed', stroke: '#EF4444' }
                ]}
              />
              <div className="mt-10 md:mt-7 h">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                  <div>
                    <p className="text-xs md:text-sm text-gray-500">Total Paid</p>
                    <p className="text-base md:text-lg font-semibold text-green-600">
                      {bookingsData.reduce((sum, item) => sum + (item.paid || 0), 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs md:text-sm text-gray-500">Total Pending</p>
                    <p className="text-base md:text-lg font-semibold text-yellow-600">
                      {bookingsData.reduce((sum, item) => sum + (item.pending || 0), 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs md:text-sm text-gray-500">Total Failed</p>
                    <p className="text-base md:text-lg font-semibold text-red-600">
                      {bookingsData.reduce((sum, item) => sum + (item.failed || 0), 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full py-8 text-gray-500">
              No data available
            </div>
          )}
        </ChartCard>

        
        
        <ChartCard title="User Signups">
          {loadingGraphs ? (
            <div className="flex items-center justify-center h-full py-8">
              <IconLoader2 className="w-6 h-6 text-blue-600 animate-spin" />
              <span className="ml-2 text-gray-600">Loading...</span>
            </div>
          ) : userSignupsData.length > 0 ? (
            <SimpleChart data={userSignupsData} type="line" />
          ) : (
            <div className="flex items-center justify-center h-full py-8 text-gray-500">
              No data available
            </div>
          )}
        </ChartCard>
        {/* <ChartCard title="Booking Distribution">
          <SimpleChart data={bookingDistributionData} type="pie" />
        </ChartCard> */}
      </div>

      {/* Bottom Row */}
      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickActions />
        <RecentActivity />
      </div> */}
    </div>
  );
};

export default Dashboard;
