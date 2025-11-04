import React, { useState, useEffect, useCallback } from 'react';
import { IconMail, IconSearch, IconEdit, IconTrash, IconLoader2, IconX, IconAlertTriangle } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getSupportForms, updateSupportForm, deleteSupportForm } from '../Features/Auth/services/auth.service';
import { Badge } from '@mantine/core';

const SupportForms = () => {
  const { token } = useGlobalContext();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editModal, setEditModal] = useState({ isOpen: false, form: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, form: null });
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    inquiryType: ''
  });

  // Fetch support forms function
  const fetchSupportForms = useCallback(async (page = 1, limit = 10) => {
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await getSupportForms(page, limit, token);

      if (response.status) {
        const formsData = response.data?.forms || response.data?.data || [];
        setForms(Array.isArray(formsData) ? formsData : []);
        setPagination(response.data?.pagination || {
          page: page,
          limit: limit,
          total: formsData.length,
          pages: 1
        });
      } else {
        setError(response.message || 'Failed to fetch support forms');
      }
    } catch (err) {
      console.error('Error fetching support forms:', err);
      setError('An error occurred while fetching support forms');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchSupportForms(pagination.page, pagination.limit);
  }, [fetchSupportForms]);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchSupportForms(newPage, pagination.limit);
    }
  };

  // Filter forms based on search term
  const filteredForms = forms.filter(form => {
    const searchLower = searchTerm.toLowerCase();
    const name = (form.name || '').toLowerCase();
    const email = (form.email || '').toLowerCase();
    const subject = (form.subject || '').toLowerCase();
    const inquiryType = (form.inquiryType || '').toLowerCase();
    
    return !searchTerm ||
      name.includes(searchLower) ||
      email.includes(searchLower) ||
      subject.includes(searchLower) ||
      inquiryType.includes(searchLower);
  });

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

  // Open edit modal
  const openEditModal = (form) => {
    setEditModal({ isOpen: true, form });
    setFormData({
      name: form.name || '',
      email: form.email || '',
      phone: form.phone || '',
      subject: form.subject || '',
      message: form.message || '',
      inquiryType: form.inquiryType || ''
    });
    setError('');
    setSuccessMessage('');
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ isOpen: false, form: null });
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      inquiryType: ''
    });
  };

  // Open delete modal
  const openDeleteModal = (form) => {
    setDeleteModal({ isOpen: true, form });
    setError('');
    setSuccessMessage('');
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, form: null });
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle update form
  const handleUpdateForm = async (e) => {
    e.preventDefault();
    
    if (!editModal.form || !token) return;

    try {
      setUpdating(true);
      setError('');
      setSuccessMessage('');

      const formId = editModal.form._id || editModal.form.id;

      const response = await updateSupportForm(formId, formData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Support form updated successfully');
        closeEditModal();
        await fetchSupportForms(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update support form');
      }
    } catch (err) {
      console.error('Error updating support form:', err);
      setError('An error occurred while updating the support form');
    } finally {
      setUpdating(false);
    }
  };

  // Handle delete form
  const handleDeleteForm = async () => {
    if (!deleteModal.form || !token) return;

    try {
      setDeleting(true);
      setError('');
      setSuccessMessage('');

      const formId = deleteModal.form._id || deleteModal.form.id;

      const response = await deleteSupportForm(formId, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Support form deleted successfully');
        closeDeleteModal();
        await fetchSupportForms(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to delete support form');
      }
    } catch (err) {
      console.error('Error deleting support form:', err);
      setError('An error occurred while deleting the support form');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <IconMail className="w-7 h-7" />
            Support Forms
          </h1>
          <p className="text-gray-600 mt-1">Manage customer support inquiries</p>
        </div>
      </div>

      {/* Success/Error Messages */}
      {(successMessage || error) && (
        <div className={`p-4 rounded-lg ${successMessage ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <IconAlertTriangle className="w-5 h-5" />
              <span>{successMessage || error}</span>
            </div>
            <button
              onClick={() => {
                setSuccessMessage('');
                setError('');
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <IconX className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search support forms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Forms Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading support forms...</span>
        </div>
      ) : filteredForms.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <IconMail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No support forms found</h3>
          <p className="text-gray-500">No support forms have been submitted yet.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Subject
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Inquiry Type
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredForms.map((form) => (
                    <tr key={form._id || form.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{form.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{form.email || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{form.phone || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate" title={form.subject || 'N/A'}>
                          {form.subject || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{form.inquiryType || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge color={form.status === 'NEW' ? 'blue' : form.status === 'RESOLVED' ? 'green' : 'gray'}>
                          {form.status || 'N/A'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{formatDate(form.createdAt)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openEditModal(form)}
                            className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                            title="Edit"
                          >
                            <IconEdit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(form)}
                            className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <IconTrash className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4">
              <div className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} forms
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
        </>
      )}

      {/* Edit Form Modal */}
      {editModal.isOpen && editModal.form && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Edit Support Form</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateForm} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter email"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleFormChange}
                  placeholder="Enter phone number"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter subject"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleFormChange}
                  required
                  rows={5}
                  placeholder="Enter message"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Inquiry Type
                </label>
                <input
                  type="text"
                  name="inquiryType"
                  value={formData.inquiryType}
                  onChange={handleFormChange}
                  placeholder="Enter inquiry type"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {updating && <IconLoader2 className="w-4 h-4 animate-spin" />}
                  <span>{updating ? 'Updating...' : 'Update'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && deleteModal.form && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <IconAlertTriangle className="w-8 h-8 text-red-600" />
              <h2 className="text-xl font-bold text-gray-900">Delete Support Form</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the support form from <strong>{deleteModal.form.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteForm}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {deleting && <IconLoader2 className="w-4 h-4 animate-spin" />}
                <span>{deleting ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportForms;

