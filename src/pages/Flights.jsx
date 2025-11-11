import React, { useState, useEffect, useCallback } from 'react';
import { IconPlane, IconPlus, IconSearch, IconFilter, IconLoader2, IconChevronDown, IconChevronUp, IconCalendar, IconUser, IconMail, IconPhone, IconMapPin, IconX, IconEye, IconChartBar, IconCurrencyDollar, IconClock, IconCheck } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getAllCheckouts, getCheckoutAnalytics } from '../Features/Auth/services/auth.service';
import { Badge } from '@mantine/core';

const Flights = () => {
  const { token } = useGlobalContext();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    paymentStatus: '',
    startDate: '',
    endDate: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [analytics, setAnalytics] = useState({
    totalBookings: 0,
    paidBookings: 0,
    pendingBookings: 0,
    revenue: {
      total: 0,
      currency: 'GHS'
    }
  });
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Fetch all flight bookings
  const fetchBookings = useCallback(async (page = 1, limit = 10) => {
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await getAllCheckouts(
        token,
        page,
        limit,
        filters.status,
        filters.paymentStatus,
        filters.startDate,
        filters.endDate
      );

      if (response.status) {
        const bookingsData = response.data || [];
        setBookings(Array.isArray(bookingsData) ? bookingsData : []);
        setPagination(response.pagination || {
          page: page,
          limit: limit,
          total: bookingsData.length,
          pages: 1
        });
      } else {
        setError(response.message || 'Failed to fetch flight bookings');
      }
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('An error occurred while fetching flight bookings');
    } finally {
      setLoading(false);
    }
  }, [token, filters]);

  // Fetch analytics
  const fetchAnalytics = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingAnalytics(true);
      const response = await getCheckoutAnalytics(token);

      if (response.status) {
        const analyticsData = response.data || {};
        setAnalytics({
          totalBookings: analyticsData.totalBookings || 0,
          paidBookings: analyticsData.paidBookings || 0,
          pendingBookings: analyticsData.pendingBookings || 0,
          revenue: analyticsData.revenue || {
            total: 0,
            currency: 'GHS'
          }
        });
      } else {
        console.error('Failed to fetch analytics:', response.message);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchBookings(pagination.page, pagination.limit);
      fetchAnalytics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, pagination.page, pagination.limit]);

  // Refetch when filters change
  useEffect(() => {
    if (token) {
      setPagination(prev => ({ ...prev, page: 1 }));
      fetchBookings(1, pagination.limit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.paymentStatus, filters.startDate, filters.endDate]);

  // View booking details
  const viewBookingDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  // Close details modal
  const closeDetailsModal = () => {
    setSelectedBooking(null);
    setShowDetailsModal(false);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format currency
  const formatCurrency = (amount, currency = 'GHS') => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: currency || 'GHS'
    }).format(amount);
  };

  // Handle filter change
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      status: '',
      paymentStatus: '',
      startDate: '',
      endDate: ''
    });
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  // Filter bookings based on search term (client-side for display only)
  const filteredBookings = bookings.filter(booking => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    const bookingRef = (booking.bookingReference || '').toLowerCase();
    const contactName = (booking.contactInfo?.name || '').toLowerCase();
    const contactEmail = (booking.contactInfo?.email || '').toLowerCase();
    const from = (booking.flight?.from || '').toLowerCase();
    const to = (booking.flight?.to || '').toLowerCase();

    return bookingRef.includes(searchLower) ||
      contactName.includes(searchLower) ||
      contactEmail.includes(searchLower) ||
      from.includes(searchLower) ||
      to.includes(searchLower);
  });

  // Use analytics data for statistics
  const totalBookings = analytics.totalBookings;
  const paidBookings = analytics.paidBookings;
  const revenue = analytics.revenue.total || 0;
  const revenueCurrency = analytics.revenue.currency || 'GHS';
  const pendingBookings = analytics.pendingBookings;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <IconPlane className="w-7 h-7" />
            Flight Bookings
          </h1>
          <p className="text-gray-600 mt-1">Manage all flight reservations and bookings</p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 text-red-800 border border-red-200 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => setError('')}
              className="text-red-400 hover:text-red-600"
            >
              <IconX className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-4 mb-4">
          <div className="flex-1 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by booking reference, name, email, or route..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <IconFilter className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="border-t border-gray-200 pt-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Status</label>
                <select
                  value={filters.paymentStatus}
                  onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Payment Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="FAILED">Failed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center justify-end mt-4">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Bookings Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{totalBookings}</p>
            </div>
            <div className="text-gray-600 rounded-full p-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 256 256"><path fill="currentColor" d="M176 216a8 8 0 0 1-8 8H24a8 8 0 0 1 0-16h144a8 8 0 0 1 8 8m70.31-129.24l-18.64-23.89l-.12-.15a39.82 39.82 0 0 0-51.28-9.12L124.7 84.38L70.76 64.54a8 8 0 0 0-5.59 0L58 67.27l-.32.13a16 16 0 0 0-4.53 26.47L75 115.06l-20.17 12.2l-28.26-9.54a8 8 0 0 0-6.08.4l-3 1.47A16 16 0 0 0 13 145.8l36 35.27l.12.12a39.78 39.78 0 0 0 27.28 10.87a40.2 40.2 0 0 0 20.26-5.52l147.41-88a8 8 0 0 0 2.21-11.78Z" /></svg>
            </div>
          </div>
        </div>

        {/* Paid Bookings Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
           
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Paid Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{paidBookings}</p>
            </div>
            <div className="text-blue-600 rounded-full p-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 256 256"><path fill="currentColor" d="M176 216a8 8 0 0 1-8 8H24a8 8 0 0 1 0-16h144a8 8 0 0 1 8 8m70.31-129.24l-18.64-23.89l-.12-.15a39.82 39.82 0 0 0-51.28-9.12L124.7 84.38L70.76 64.54a8 8 0 0 0-5.59 0L58 67.27l-.32.13a16 16 0 0 0-4.53 26.47L75 115.06l-20.17 12.2l-28.26-9.54a8 8 0 0 0-6.08.4l-3 1.47A16 16 0 0 0 13 145.8l36 35.27l.12.12a39.78 39.78 0 0 0 27.28 10.87a40.2 40.2 0 0 0 20.26-5.52l147.41-88a8 8 0 0 0 2.21-11.78Z" /></svg>
            </div>
          </div>
        </div>

        {/* Revenue Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Revenue</p>
              <p className="font-bold text-gray-900">{formatCurrency(revenue, revenueCurrency)}</p>
            </div>
            <div className="text-green-600 rounded-full p-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 256 256"><path fill="currentColor" d="M176 216a8 8 0 0 1-8 8H24a8 8 0 0 1 0-16h144a8 8 0 0 1 8 8m70.31-129.24l-18.64-23.89l-.12-.15a39.82 39.82 0 0 0-51.28-9.12L124.7 84.38L70.76 64.54a8 8 0 0 0-5.59 0L58 67.27l-.32.13a16 16 0 0 0-4.53 26.47L75 115.06l-20.17 12.2l-28.26-9.54a8 8 0 0 0-6.08.4l-3 1.47A16 16 0 0 0 13 145.8l36 35.27l.12.12a39.78 39.78 0 0 0 27.28 10.87a40.2 40.2 0 0 0 20.26-5.52l147.41-88a8 8 0 0 0 2.21-11.78Z" /></svg>
            </div>
          </div>
        </div>

        {/* Pending Bookings Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Pending Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{pendingBookings}</p>
            </div>
            <div className="text-orange-600 rounded-full p-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 256 256"><path fill="currentColor" d="M176 216a8 8 0 0 1-8 8H24a8 8 0 0 1 0-16h144a8 8 0 0 1 8 8m70.31-129.24l-18.64-23.89l-.12-.15a39.82 39.82 0 0 0-51.28-9.12L124.7 84.38L70.76 64.54a8 8 0 0 0-5.59 0L58 67.27l-.32.13a16 16 0 0 0-4.53 26.47L75 115.06l-20.17 12.2l-28.26-9.54a8 8 0 0 0-6.08.4l-3 1.47A16 16 0 0 0 13 145.8l36 35.27l.12.12a39.78 39.78 0 0 0 27.28 10.87a40.2 40.2 0 0 0 20.26-5.52l147.41-88a8 8 0 0 0 2.21-11.78Z" /></svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
          <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading flight bookings...</span>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <IconPlane className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
          <p className="text-gray-500">No flight bookings match your search criteria.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking Reference</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBookings.map((booking) => {
                  const flight = booking.flight || {};
                  const contactInfo = booking.contactInfo || {};

                  return (
                    <tr key={booking._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{booking.bookingReference}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="flex items-center space-x-1">
                            <span className="font-medium">{flight.fromCode || 'N/A'}</span>
                            <IconMapPin className="w-4 h-4 text-gray-400" />
                            <span className="font-medium">{flight.toCode || 'N/A'}</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">{flight.airline || 'N/A'}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{contactInfo.name || 'N/A'}</div>
                        <div className="text-xs text-gray-500">{contactInfo.email || 'N/A'}</div>
                      </td>
                      <td className="text-center py-4 whitespace-nowrap">
                        <Badge  color={booking.status === 'CONFIRMED' ? 'green' : booking.status === 'PENDING' ? 'yellow' : 'red'}>
                          {booking.status}
                        </Badge>
                      </td>
                      <td className="text-center py-4 whitespace-nowrap">
                        <Badge color={booking.paymentStatus === 'PAID' ? 'green' : booking.paymentStatus === 'PENDING' ? 'yellow' : 'red'}>
                          {booking.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">
                          {formatCurrency(booking.totalAmount, booking.currency)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(booking.createdAt)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => viewBookingDetails(booking)}
                          className="text-blue-600 hover:text-blue-900 flex items-center space-x-1"
                        >
                          <IconEye className="w-4 h-4" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Booking Details Modal */}
      {showDetailsModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Booking Details</h2>
              <button
                onClick={closeDetailsModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              {(() => {
                const booking = selectedBooking;
                const flight = booking.flight || {};
                const contactInfo = booking.contactInfo || {};

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Flight Information */}
                    <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <IconPlane className="w-5 h-5" />
                        Flight Information
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Route:</span>
                          <span className="font-medium">{flight.from} → {flight.to}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Airline:</span>
                          <span className="font-medium">{flight.airline || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Flight Number:</span>
                          <span className="font-medium">{flight.flightNumber || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Class:</span>
                          <span className="font-medium">{flight.class || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Duration:</span>
                          <span className="font-medium">{flight.duration || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Stops:</span>
                          <span className="font-medium">{flight.stops || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Departure:</span>
                          <span className="font-medium">{formatDate(flight.departure)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Arrival:</span>
                          <span className="font-medium">{formatDate(flight.arrival)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <IconUser className="w-5 h-5" />
                        Contact Information
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <IconUser className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">Name:</span>
                          <span className="font-medium">{contactInfo.name || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <IconMail className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">Email:</span>
                          <span className="font-medium">{contactInfo.email || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <IconPhone className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">Phone:</span>
                          <span className="font-medium">{contactInfo.phone || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Travelers */}
                    <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 md:col-span-2">
                      <h4 className="font-semibold text-gray-900 mb-4">Travelers</h4>
                      <div className="space-y-2">
                        {booking.travelers && booking.travelers.length > 0 ? (
                          booking.travelers.map((traveler, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg text-sm">
                              <div className="flex items-center space-x-3">
                                <span className="font-medium">{traveler.NamePrefix || ''} {traveler.GivenName || ''} {traveler.Surname || ''}</span>
                                <Badge size="sm" color="blue">{traveler.PassengerType || 'N/A'}</Badge>
                                <span className="text-gray-600">Gender: {traveler.Gender || 'N/A'}</span>
                                <span className="text-gray-600">DOB: {traveler.BirthDate || 'N/A'}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-500 text-sm">No travelers information available</p>
                        )}
                      </div>
                    </div>

                    {/* Booking Details */}
                    <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                      <h4 className="font-semibold text-gray-900 mb-4">Booking Details</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Booking Reference:</span>
                          <span className="font-medium">{booking.bookingReference}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Amount:</span>
                          <span className="font-semibold text-lg">{formatCurrency(booking.totalAmount, booking.currency)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Created At:</span>
                          <span className="font-medium">{formatDate(booking.createdAt)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">User ID:</span>
                          <span className="font-medium">{booking.userId || 'Guest'}</span>
                        </div>
                        {booking.checkoutId && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Checkout ID:</span>
                            <span className="font-medium text-xs">{booking.checkoutId}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Notes */}
                    {booking.notes && (
                      <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                        <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                        <p className="text-sm text-gray-600">{booking.notes}</p>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
            <div className="border-t border-gray-200 p-6 flex items-center justify-end">
              <button
                onClick={closeDetailsModal}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {!loading && pagination.pages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4">
          <div className="text-sm text-gray-600">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} bookings
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm text-gray-600">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Flights;
