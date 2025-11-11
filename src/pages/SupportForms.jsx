import React, { useState, useEffect, useCallback } from 'react';
import { IconMail, IconSearch, IconEdit, IconTrash, IconLoader2, IconX, IconAlertTriangle, IconTag, IconPlus } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getSupportForms, updateSupportForm, deleteSupportForm, getInquiryTypes, createInquiryType, updateInquiryType, deleteInquiryType } from '../Features/Auth/services/auth.service';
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
    inquiryType: '',
    status: 'NEW'
  });
  const [inquiryTypes, setInquiryTypes] = useState([]);
  const [loadingInquiryTypes, setLoadingInquiryTypes] = useState(false);
  const [inquiryTypeModal, setInquiryTypeModal] = useState({ isOpen: false, mode: 'add', inquiryType: null });
  const [inquiryTypeDeleteModal, setInquiryTypeDeleteModal] = useState({ isOpen: false, inquiryType: null });
  const [creatingInquiryType, setCreatingInquiryType] = useState(false);
  const [updatingInquiryType, setUpdatingInquiryType] = useState(false);
  const [deletingInquiryType, setDeletingInquiryType] = useState(false);
  const [inquiryTypeFormData, setInquiryTypeFormData] = useState({
    name: '',
    description: '',
    status: 'ACTIVE'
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

  // Fetch inquiry types function
  const fetchInquiryTypes = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingInquiryTypes(true);
      const response = await getInquiryTypes(token);

      if (response.status) {
        const inquiryTypesData = response.data || [];
        setInquiryTypes(Array.isArray(inquiryTypesData) ? inquiryTypesData : []);
      } else {
        console.error('Failed to fetch inquiry types:', response.message);
      }
    } catch (err) {
      console.error('Error fetching inquiry types:', err);
    } finally {
      setLoadingInquiryTypes(false);
    }
  }, [token]);

  useEffect(() => {
    fetchSupportForms(pagination.page, pagination.limit);
    fetchInquiryTypes();
  }, [fetchSupportForms, fetchInquiryTypes]);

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
    const inquiryType = (form.inquiryType?.name || form.inquiryType || '').toLowerCase();
    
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
      inquiryType: form.inquiryType?.id || form.inquiryType?._id || form.inquiryType || '',
      status: form.status || 'NEW'
    });
    setError('');
    setSuccessMessage('');
    fetchInquiryTypes();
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
      inquiryType: '',
      status: 'NEW'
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

  // Inquiry Type Management Functions
  const openInquiryTypeModal = (mode = 'add', inquiryType = null) => {
    setInquiryTypeModal({ isOpen: true, mode, inquiryType });
    setInquiryTypeFormData({
      name: inquiryType?.name || '',
      description: inquiryType?.description || '',
      status: inquiryType?.status || 'ACTIVE'
    });
    setError('');
    setSuccessMessage('');
  };

  const closeInquiryTypeModal = () => {
    setInquiryTypeModal({ isOpen: false, mode: 'add', inquiryType: null });
    setInquiryTypeFormData({
      name: '',
      description: '',
      status: 'ACTIVE'
    });
  };

  const openInquiryTypeDeleteModal = (inquiryType) => {
    setInquiryTypeDeleteModal({ isOpen: true, inquiryType });
    setError('');
    setSuccessMessage('');
  };

  const closeInquiryTypeDeleteModal = () => {
    setInquiryTypeDeleteModal({ isOpen: false, inquiryType: null });
  };

  const handleInquiryTypeFormChange = (e) => {
    const { name, value } = e.target;
    setInquiryTypeFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateInquiryType = async (e) => {
    e.preventDefault();
    if (!token) return;

    try {
      setCreatingInquiryType(true);
      setError('');
      setSuccessMessage('');

      if (!inquiryTypeFormData.name) {
        setError('Inquiry type name is required');
        setCreatingInquiryType(false);
        return;
      }

      const response = await createInquiryType(inquiryTypeFormData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Inquiry type created successfully');
        closeInquiryTypeModal();
        await fetchInquiryTypes();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to create inquiry type');
      }
    } catch (err) {
      console.error('Error creating inquiry type:', err);
      setError('An error occurred while creating the inquiry type');
    } finally {
      setCreatingInquiryType(false);
    }
  };

  const handleUpdateInquiryType = async (e) => {
    e.preventDefault();
    if (!inquiryTypeModal.inquiryType || !token) return;

    try {
      setUpdatingInquiryType(true);
      setError('');
      setSuccessMessage('');

      const inquiryTypeId = inquiryTypeModal.inquiryType.id || inquiryTypeModal.inquiryType._id;
      const response = await updateInquiryType(inquiryTypeId, inquiryTypeFormData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Inquiry type updated successfully');
        closeInquiryTypeModal();
        await fetchInquiryTypes();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update inquiry type');
      }
    } catch (err) {
      console.error('Error updating inquiry type:', err);
      setError('An error occurred while updating the inquiry type');
    } finally {
      setUpdatingInquiryType(false);
    }
  };

  const handleDeleteInquiryType = async () => {
    if (!inquiryTypeDeleteModal.inquiryType || !token) return;

    try {
      setDeletingInquiryType(true);
      setError('');
      setSuccessMessage('');

      const inquiryTypeId = inquiryTypeDeleteModal.inquiryType.id || inquiryTypeDeleteModal.inquiryType._id;
      const response = await deleteInquiryType(inquiryTypeId, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Inquiry type deleted successfully');
        closeInquiryTypeDeleteModal();
        await fetchInquiryTypes();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to delete inquiry type');
      }
    } catch (err) {
      console.error('Error deleting inquiry type:', err);
      setError('An error occurred while deleting the inquiry type');
    } finally {
      setDeletingInquiryType(false);
    }
  };

  return (
    <div className="space-y-6 mt-3">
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
                        <div className="text-sm text-gray-900">{form.inquiryType?.name || form.inquiryType || 'N/A'}</div>
                      </td>
                      <td className="px-6 text-center py-4 whitespace-nowrap">
                        <Badge color={
                          form.status === 'NEW' ? 'blue' : 
                          form.status === 'IN_PROGRESS' ? 'yellow' : 
                          form.status === 'RESOLVED' ? 'green' : 
                          form.status === 'CLOSED' ? 'gray' : 'gray'
                        }>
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
                <div className="flex items-center space-x-2">
                  <select
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleFormChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select an inquiry type</option>
                    {inquiryTypes.map((type) => (
                      <option key={type.id || type._id} value={type.id || type._id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openInquiryTypeModal('add')}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                    title="Manage Inquiry Types"
                  >
                    <IconTag className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleFormChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="NEW">NEW</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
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

      {/* Inquiry Type Management Section */}
      <div className="mt-12 bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <IconTag className="w-6 h-6" />
              Inquiry Type Management
            </h2>
            <p className="text-gray-600 mt-1">Manage inquiry types for support forms</p>
          </div>
          <button
            onClick={() => openInquiryTypeModal('add')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <IconPlus className="w-5 h-5" />
            <span>New Inquiry Type</span>
          </button>
        </div>

        {loadingInquiryTypes ? (
          <div className="flex items-center justify-center py-8">
            <IconLoader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading inquiry types...</span>
          </div>
        ) : inquiryTypes.length === 0 ? (
          <div className="text-center py-8">
            <IconTag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No inquiry types found. Create your first inquiry type.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inquiryTypes.map((inquiryType) => (
              <div key={inquiryType.id || inquiryType._id} className="bg-gray-50 rounded-lg border border-gray-200 p-4 flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{inquiryType.name}</h3>
                  {inquiryType.description && (
                    <p className="text-sm text-gray-600 mt-1">{inquiryType.description}</p>
                  )}
                  <Badge color={inquiryType.status === 'ACTIVE' ? 'green' : 'gray'} className="mt-2">
                    {inquiryType.status || 'N/A'}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => openInquiryTypeModal('edit', inquiryType)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <IconEdit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openInquiryTypeDeleteModal(inquiryType)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <IconTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Inquiry Type Modal */}
      {inquiryTypeModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                {inquiryTypeModal.mode === 'add' ? 'Add' : 'Edit'} Inquiry Type
              </h2>
              <button
                onClick={closeInquiryTypeModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={inquiryTypeModal.mode === 'add' ? handleCreateInquiryType : handleUpdateInquiryType} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={inquiryTypeFormData.name}
                  onChange={handleInquiryTypeFormChange}
                  required
                  placeholder="Enter inquiry type name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={inquiryTypeFormData.description}
                  onChange={handleInquiryTypeFormChange}
                  rows={3}
                  placeholder="Enter description"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={inquiryTypeFormData.status}
                  onChange={handleInquiryTypeFormChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeInquiryTypeModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inquiryTypeModal.mode === 'add' ? creatingInquiryType : updatingInquiryType}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {(inquiryTypeModal.mode === 'add' ? creatingInquiryType : updatingInquiryType) && <IconLoader2 className="w-4 h-4 animate-spin" />}
                  <span>{inquiryTypeModal.mode === 'add' ? (creatingInquiryType ? 'Creating...' : 'Create') : (updatingInquiryType ? 'Updating...' : 'Update')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inquiry Type Delete Modal */}
      {inquiryTypeDeleteModal.isOpen && inquiryTypeDeleteModal.inquiryType && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <IconAlertTriangle className="w-8 h-8 text-red-600" />
              <h2 className="text-xl font-bold text-gray-900">Delete Inquiry Type</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{inquiryTypeDeleteModal.inquiryType.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={closeInquiryTypeDeleteModal}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteInquiryType}
                disabled={deletingInquiryType}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {deletingInquiryType && <IconLoader2 className="w-4 h-4 animate-spin" />}
                <span>{deletingInquiryType ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportForms;

