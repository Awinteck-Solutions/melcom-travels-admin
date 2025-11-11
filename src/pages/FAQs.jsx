import React, { useState, useEffect, useCallback } from 'react';
import { IconHelp, IconPlus, IconSearch, IconEdit, IconTrash, IconLoader2, IconX, IconAlertTriangle, IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getFAQs, createFAQ, updateFAQ, deleteFAQ } from '../Features/Auth/services/auth.service';
import { Badge, Accordion } from '@mantine/core';

const FAQs = () => {
  const { token } = useGlobalContext();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState({ isOpen: false, faq: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, faq: null });
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [formData, setFormData] = useState({
    question: '',
    answer: '',
    category: '',
    order: 0,
    status: 'ACTIVE'
  });
  // Fetch FAQs function
  const fetchFAQs = useCallback(async (page = 1, limit = 10) => {
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await getFAQs(page, limit, token);

      if (response.status) {
        const faqsData = response.data?.data || response.data || [];
        setFaqs(Array.isArray(faqsData) ? faqsData : []);
        setPagination(response.data?.pagination || {
          page: page,
          limit: limit,
          total: faqsData.length,
          pages: 1
        });
      } else {
        setError(response.message || 'Failed to fetch FAQs');
      }
    } catch (err) {
      console.error('Error fetching FAQs:', err);
      setError('An error occurred while fetching FAQs');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchFAQs(pagination.page, pagination.limit);
  }, [fetchFAQs]);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchFAQs(newPage, pagination.limit);
    }
  };

  // Get unique categories from FAQs
  const categories = [...new Set(faqs.map(faq => faq.category).filter(Boolean))];

  // Filter FAQs based on search term, category, and status
  const filteredFAQs = faqs.filter(faq => {
    const searchLower = searchTerm.toLowerCase();
    const question = (faq.question || '').toLowerCase();
    const answer = (faq.answer || '').toLowerCase();
    const category = (faq.category || '').toLowerCase();
    
    const matchesSearch = !searchTerm ||
      question.includes(searchLower) ||
      answer.includes(searchLower) ||
      category.includes(searchLower);
    
    const matchesCategory = !categoryFilter || faq.category === categoryFilter;
    const matchesStatus = !statusFilter || faq.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });


  // Open add modal
  const openAddModal = () => {
    setAddModal(true);
    setFormData({
      question: '',
      answer: '',
      category: '',
      order: 0,
      status: 'ACTIVE'
    });
    setError('');
    setSuccessMessage('');
  };

  // Close add modal
  const closeAddModal = () => {
    setAddModal(false);
    setFormData({
      question: '',
      answer: '',
      category: '',
      order: 0,
      status: 'ACTIVE'
    });
  };

  // Open edit modal
  const openEditModal = (faq) => {
    setEditModal({ isOpen: true, faq });
    setFormData({
      question: faq.question || '',
      answer: faq.answer || '',
      category: faq.category || '',
      order: faq.order || 0,
      status: faq.status || 'ACTIVE'
    });
    setError('');
    setSuccessMessage('');
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ isOpen: false, faq: null });
    setFormData({
      question: '',
      answer: '',
      category: '',
      order: 0,
      status: 'ACTIVE'
    });
  };

  // Open delete modal
  const openDeleteModal = (faq) => {
    setDeleteModal({ isOpen: true, faq });
    setError('');
    setSuccessMessage('');
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, faq: null });
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'order' ? parseInt(value) || 0 : value
    }));
  };

  // Handle create FAQ
  const handleCreateFAQ = async (e) => {
    e.preventDefault();
    if (!token) return;

    try {
      setCreating(true);
      setError('');
      setSuccessMessage('');

      if (!formData.question || !formData.answer) {
        setError('Question and answer are required');
        setCreating(false);
        return;
      }

      const response = await createFAQ(formData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'FAQ created successfully');
        closeAddModal();
        await fetchFAQs(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to create FAQ');
      }
    } catch (err) {
      console.error('Error creating FAQ:', err);
      setError('An error occurred while creating the FAQ');
    } finally {
      setCreating(false);
    }
  };

  // Handle update FAQ
  const handleUpdateFAQ = async (e) => {
    e.preventDefault();
    if (!editModal.faq || !token) return;

    try {
      setUpdating(true);
      setError('');
      setSuccessMessage('');

      if (!formData.question || !formData.answer) {
        setError('Question and answer are required');
        setUpdating(false);
        return;
      }

      const faqId = editModal.faq._id || editModal.faq.id;
      const response = await updateFAQ(faqId, formData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'FAQ updated successfully');
        closeEditModal();
        await fetchFAQs(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update FAQ');
      }
    } catch (err) {
      console.error('Error updating FAQ:', err);
      setError('An error occurred while updating the FAQ');
    } finally {
      setUpdating(false);
    }
  };

  // Handle delete FAQ
  const handleDeleteFAQ = async () => {
    if (!deleteModal.faq || !token) return;

    try {
      setDeleting(true);
      setError('');
      setSuccessMessage('');

      const faqId = deleteModal.faq._id || deleteModal.faq.id;
      const response = await deleteFAQ(faqId, token);

      if (response.status) {
        setSuccessMessage(response.message || 'FAQ deleted successfully');
        closeDeleteModal();
        await fetchFAQs(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to delete FAQ');
      }
    } catch (err) {
      console.error('Error deleting FAQ:', err);
      setError('An error occurred while deleting the FAQ');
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
            <IconHelp className="w-7 h-7" />
            FAQ Management
          </h1>
          <p className="text-gray-600 mt-1">Manage frequently asked questions and help content</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <IconPlus className="w-5 h-5" />
          <span>New FAQ</span>
        </button>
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

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative w-full md:w-auto">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search FAQs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="w-full md:w-48">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full md:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* FAQs Accordion */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading FAQs...</span>
        </div>
      ) : filteredFAQs.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <IconHelp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No FAQs found</h3>
          <p className="text-gray-500">No FAQs match your search criteria or no FAQs have been created yet.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <Accordion defaultValue={null} multiple>
              {filteredFAQs.map((faq) => {
                const faqId = faq._id || faq.id;
                
                return (
                  <Accordion.Item key={faqId} value={faqId}>
                    <Accordion.Control>
                      <div className="flex items-center justify-between w-full pr-4">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 text-left">
                              {faq.question}
                            </h3>
                            <div className="flex items-center space-x-3 mt-1">
                              <Badge color={faq.status === 'ACTIVE' ? 'green' : 'gray'} size="sm">
                                {faq.status || 'N/A'}
                              </Badge>
                              {faq.category && (
                                <Badge color="blue" variant="light" size="sm">
                                  {faq.category}
                                </Badge>
                              )}
                              <span className="text-xs text-gray-500">Order: {faq.order || 0}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(faq);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <IconEdit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openDeleteModal(faq);
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <IconTrash className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </Accordion.Control>
                    <Accordion.Panel>
                      <div className="px-6 pb-6">
                        <div className="border-t border-gray-100 pt-4">
                          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </Accordion.Panel>
                  </Accordion.Item>
                );
              })}
            </Accordion>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4">
              <div className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} FAQs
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

      {/* Add FAQ Modal */}
      {addModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Add FAQ</h2>
              <button
                onClick={closeAddModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateFAQ} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Question <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="question"
                  value={formData.question}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter question"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Answer <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="answer"
                  value={formData.answer}
                  onChange={handleFormChange}
                  required
                  rows={6}
                  placeholder="Enter answer"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                  placeholder="Enter category"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Order
                  </label>
                  <input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleFormChange}
                    min="0"
                    placeholder="Enter order"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {creating && <IconLoader2 className="w-4 h-4 animate-spin" />}
                  <span>{creating ? 'Creating...' : 'Create'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit FAQ Modal */}
      {editModal.isOpen && editModal.faq && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Edit FAQ</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateFAQ} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Question <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="question"
                  value={formData.question}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter question"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Answer <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="answer"
                  value={formData.answer}
                  onChange={handleFormChange}
                  required
                  rows={6}
                  placeholder="Enter answer"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                  placeholder="Enter category"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Order
                  </label>
                  <input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleFormChange}
                    min="0"
                    placeholder="Enter order"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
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
      {deleteModal.isOpen && deleteModal.faq && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <IconAlertTriangle className="w-8 h-8 text-red-600" />
              <h2 className="text-xl font-bold text-gray-900">Delete FAQ</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the FAQ: <strong>"{deleteModal.faq.question}"</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteFAQ}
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

export default FAQs;
