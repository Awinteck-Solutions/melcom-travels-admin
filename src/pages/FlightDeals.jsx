import React, { useState, useEffect, useCallback } from 'react';
import { IconPlaneInflight, IconPlus, IconSearch, IconFilter, IconEdit, IconTrash, IconLoader2, IconX, IconAlertTriangle, IconMapPin, IconCurrencyDollar, IconTag, IconPhoto, IconUpload, IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getSpecialDeals, createSpecialDeal, updateSpecialDeal, deleteSpecialDeal, getSpecialDealsCategories, createSpecialDealsCategory, updateSpecialDealsCategory, deleteSpecialDealsCategory, getImages, uploadImage } from '../Features/Auth/services/auth.service';
import { Badge, FileButton } from '@mantine/core';

const FlightDeals = () => {
  const { token } = useGlobalContext();
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [addModal, setAddModal] = useState({ isOpen: false });
  const [editModal, setEditModal] = useState({ isOpen: false, deal: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, deal: null });
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoryModal, setCategoryModal] = useState({ isOpen: false, mode: 'add', category: null }); // 'add' or 'edit'
  const [categoryDeleteModal, setCategoryDeleteModal] = useState({ isOpen: false, category: null });
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [updatingCategory, setUpdatingCategory] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    status: 'ACTIVE'
  });
  const [imageModal, setImageModal] = useState({ isOpen: false, mode: 'add' }); // 'add' or 'edit'
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showImageList, setShowImageList] = useState(false); // Toggle for image list visibility
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [formData, setFormData] = useState({
    url: '',
    title: '',
    state: '',
    country: '',
    amount: '',
    category: '',
    status: 'ACTIVE'
  });

  // Fetch special deals function
  const fetchSpecialDeals = useCallback(async (page = 1, limit = 10) => {
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await getSpecialDeals(page, limit, token);

      if (response.status) {
        // API returns: { success, data: [deals], pagination: {...} }
        const dealsData = response.data?.deals || response.data?.data || [];
        setDeals(Array.isArray(dealsData) ? dealsData : []);
        setPagination(response.data?.pagination || {
          page: page,
          limit: limit,
          total: dealsData.length,
          pages: 1
        });
      } else {
        setError(response.message || 'Failed to fetch special deals');
      }
    } catch (err) {
      console.error('Error fetching special deals:', err);
      setError('An error occurred while fetching special deals');
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch categories function
  const fetchCategories = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingCategories(true);
      const response = await getSpecialDealsCategories(token);

      if (response.status) {
        const categoriesData = response.data || [];
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      } else {
        console.error('Failed to fetch categories:', response.message);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoadingCategories(false);
    }
  }, [token]);

  // Fetch images function
  const fetchImages = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingImages(true);
      const response = await getImages(token);

      if (response.status) {
        // API returns: { status, data: [images] } or { status, response: [images] }
        const imagesData = response.data || [];
        setImages(Array.isArray(imagesData) ? imagesData : []);
      } else {
        setError(response.message || 'Failed to fetch images');
      }
    } catch (err) {
      console.error('Error fetching images:', err);
      setError('An error occurred while fetching images');
    } finally {
      setLoadingImages(false);
    }
  }, [token]);

  // Open image modal
  const openImageModal = (mode = 'add') => {
    setImageModal({ isOpen: true, mode });
    setShowImageList(false); // Hide image list by default
    fetchImages();
  };

  // Close image modal
  const closeImageModal = () => {
    setImageModal({ isOpen: false, mode: 'add' });
  };

  // Handle image selection
  const handleImageSelect = (imageUrl) => {
    setFormData(prev => ({
      ...prev,
      url: imageUrl
    }));
    closeImageModal();
  };

  // Handle image upload
  const handleImageUpload = async (file) => {
    if (!token || !file) return;

    try {
      setUploadingImage(true);
      setError('');

      const response = await uploadImage(file, token);

      if (response.status) {
        // Get the image URL from the response
        // The API might return the URL in different formats, adjust as needed
        const imageUrl = response.data?.url || response.data?.imageUrl || response.data?.data?.url || response.data?.data?.imageUrl;
        
        if (imageUrl) {
          setFormData(prev => ({
            ...prev,
            url: imageUrl
          }));
          setSuccessMessage('Image uploaded successfully');
          // Refresh images list
          await fetchImages();
          // Close modal after a short delay
          setTimeout(() => {
            closeImageModal();
            setSuccessMessage('');
          }, 1000);
        } else {
          setError('Image uploaded but URL not found in response');
        }
      } else {
        setError(response.message || 'Failed to upload image');
      }
    } catch (err) {
      console.error('Error uploading image:', err);
      setError('An error occurred while uploading the image');
    } finally {
      setUploadingImage(false);
    }
  };

  // Fetch special deals on component mount
  useEffect(() => {
    fetchSpecialDeals(pagination.page, pagination.limit);
    fetchCategories();
  }, [fetchSpecialDeals, fetchCategories]);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchSpecialDeals(newPage, pagination.limit);
    }
  };

  // Filter deals based on search term
  const filteredDeals = deals.filter(deal => {
    const searchLower = searchTerm.toLowerCase();
    const title = (deal.title || '').toLowerCase();
    const state = (deal.state || '').toLowerCase();
    const country = (deal.country || '').toLowerCase();
    const categoryName = (deal.category?.name || '').toLowerCase();
    
    return !searchTerm ||
      title.includes(searchLower) ||
      state.includes(searchLower) ||
      country.includes(searchLower) ||
      categoryName.includes(searchLower);
  });

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return 'N/A';
    return `GH₵ ${amount.toLocaleString()}`;
  };

  // Open add modal
  const openAddModal = () => {
    setAddModal({ isOpen: true });
    setFormData({
      url: '',
      title: '',
      state: '',
      country: '',
      amount: '',
      category: '',
      status: 'ACTIVE'
    });
    setError('');
    setSuccessMessage('');
    fetchCategories(); // Refresh categories when opening modal
  };

  // Close add modal
  const closeAddModal = () => {
    setAddModal({ isOpen: false });
    setFormData({
      url: '',
      title: '',
      state: '',
      country: '',
      amount: '',
      category: '',
      status: 'ACTIVE'
    });
  };

  // Open edit modal
  const openEditModal = (deal) => {
    setEditModal({ isOpen: true, deal });
    setFormData({
      url: deal.url || '',
      title: deal.title || '',
      state: deal.state || '',
      country: deal.country || '',
      amount: deal.amount || '',
      category: deal.category?._id || deal.category || '',
      status: deal.status || 'ACTIVE'
    });
    setError('');
    setSuccessMessage('');
    fetchCategories(); // Refresh categories when opening modal
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ isOpen: false, deal: null });
    setFormData({
      url: '',
      title: '',
      state: '',
      country: '',
      amount: '',
      category: '',
      status: 'ACTIVE'
    });
  };

  // Open delete modal
  const openDeleteModal = (deal) => {
    setDeleteModal({ isOpen: true, deal });
    setError('');
    setSuccessMessage('');
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, deal: null });
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle create deal
  const handleCreateDeal = async (e) => {
    e.preventDefault();
    
    if (!token) return;

    try {
      setCreating(true);
      setError('');
      setSuccessMessage('');

      // Prepare deal data
      const dealData = {
        url: formData.url,
        title: formData.title,
        state: formData.state,
        country: formData.country,
        amount: formData.amount.toString(),
        category: formData.category,
        status: formData.status
      };

      // Validate required fields
      if (!dealData.title || !dealData.amount) {
        setError('Title and amount are required');
        setCreating(false);
        return;
      }

      const response = await createSpecialDeal(dealData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Deal created successfully');
        closeAddModal();
        await fetchSpecialDeals(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to create deal');
      }
    } catch (err) {
      console.error('Error creating deal:', err);
      setError('An error occurred while creating the deal');
    } finally {
      setCreating(false);
    }
  };

  // Handle update deal
  const handleUpdateDeal = async (e) => {
    e.preventDefault();
    
    if (!editModal.deal || !token) return;

    try {
      setUpdating(true);
      setError('');
      setSuccessMessage('');

      const dealId = editModal.deal._id || editModal.deal.id;

      // Prepare deal data
      const dealData = {
        url: formData.url,
        title: formData.title,
        state: formData.state,
        country: formData.country,
        amount: formData.amount.toString(),
        category: formData.category,
        status: formData.status
      };

      const response = await updateSpecialDeal(dealId, dealData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Deal updated successfully');
        closeEditModal();
        await fetchSpecialDeals(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update deal');
      }
    } catch (err) {
      console.error('Error updating deal:', err);
      setError('An error occurred while updating the deal');
    } finally {
      setUpdating(false);
    }
  };

  // Handle delete deal
  const handleDeleteDeal = async () => {
    if (!deleteModal.deal || !token) return;

    try {
      setDeleting(true);
      setError('');
      setSuccessMessage('');

      const dealId = deleteModal.deal._id || deleteModal.deal.id;
      const response = await deleteSpecialDeal(dealId, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Deal deleted successfully');
        closeDeleteModal();
        await fetchSpecialDeals(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to delete deal');
      }
    } catch (err) {
      console.error('Error deleting deal:', err);
      setError('An error occurred while deleting the deal');
    } finally {
      setDeleting(false);
    }
  };

  // Category Management Functions
  const openCategoryModal = (mode = 'add', category = null) => {
    setCategoryModal({ isOpen: true, mode, category });
    if (category) {
      setCategoryFormData({
        name: category.name || '',
        status: category.status || 'ACTIVE'
      });
    } else {
      setCategoryFormData({
        name: '',
        status: 'ACTIVE'
      });
    }
    setError('');
    setSuccessMessage('');
  };

  const closeCategoryModal = () => {
    setCategoryModal({ isOpen: false, mode: 'add', category: null });
    setCategoryFormData({
      name: '',
      status: 'ACTIVE'
    });
  };

  const openCategoryDeleteModal = (category) => {
    setCategoryDeleteModal({ isOpen: true, category });
    setError('');
    setSuccessMessage('');
  };

  const closeCategoryDeleteModal = () => {
    setCategoryDeleteModal({ isOpen: false, category: null });
  };

  const handleCategoryFormChange = (e) => {
    const { name, value } = e.target;
    setCategoryFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    
    if (!token) return;

    try {
      setCreatingCategory(true);
      setError('');
      setSuccessMessage('');

      const categoryData = {
        name: categoryFormData.name
      };

      if (!categoryData.name) {
        setError('Category name is required');
        setCreatingCategory(false);
        return;
      }

      const response = await createSpecialDealsCategory(categoryData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Category created successfully');
        closeCategoryModal();
        await fetchCategories();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to create category');
      }
    } catch (err) {
      console.error('Error creating category:', err);
      setError('An error occurred while creating the category');
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    
    if (!categoryModal.category || !token) return;

    try {
      setUpdatingCategory(true);
      setError('');
      setSuccessMessage('');

      const categoryId = categoryModal.category._id || categoryModal.category.id;
      const categoryData = {
        name: categoryFormData.name,
        status: categoryFormData.status
      };

      const response = await updateSpecialDealsCategory(categoryId, categoryData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Category updated successfully');
        closeCategoryModal();
        await fetchCategories();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update category');
      }
    } catch (err) {
      console.error('Error updating category:', err);
      setError('An error occurred while updating the category');
    } finally {
      setUpdatingCategory(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!categoryDeleteModal.category || !token) return;

    try {
      setDeletingCategory(true);
      setError('');
      setSuccessMessage('');

      const categoryId = categoryDeleteModal.category._id || categoryDeleteModal.category.id;
      const response = await deleteSpecialDealsCategory(categoryId, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Category deleted successfully');
        closeCategoryDeleteModal();
        await fetchCategories();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to delete category');
      }
    } catch (err) {
      console.error('Error deleting category:', err);
      setError('An error occurred while deleting the category');
    } finally {
      setDeletingCategory(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Flight Deals</h1>
          <p className="text-gray-600">Manage special flight deals and promotions</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <IconPlus className="w-4 h-4" />
          <span>New Deal</span>
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center justify-between">
          <span>{successMessage}</span>
          <button
            onClick={() => setSuccessMessage('')}
            className="text-green-700 hover:text-green-900"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => setError('')}
            className="text-red-700 hover:text-red-900"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search deals by title, state, country, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <IconFilter className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading flight deals...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
            <button
              onClick={() => fetchSpecialDeals(pagination.page, pagination.limit)}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Try again
            </button>
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="text-center py-12">
            <IconPlaneInflight className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? 'No deals found' : 'No flight deals'}
            </h3>
            <p className="text-gray-500">
              {searchTerm
                ? 'Try adjusting your search terms'
                : 'There are no flight deals in the system'}
            </p>
          </div>
        ) : (
          <>
            {/* Deals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDeals.map((deal) => (
                <div
                  key={deal._id || deal.id}
                  className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Deal Image */}
                  <div className="relative h-48 bg-gray-200">
                    <img
                      src={deal.url || '/placeholder-image.jpg'}
                      alt={deal.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImage not found%3C/text%3E%3C/svg%3E';
                      }}
                    />
                    {/* Status Badge */}
                    <div className="absolute top-2 right-2">
                      <Badge
                        color={deal.status === 'ACTIVE' ? 'green' : 'gray'}
                        variant="filled"
                      >
                        {deal.status || 'ACTIVE'}
                      </Badge>
                    </div>
                  </div>

                  {/* Deal Content */}
                  <div className="p-4">
                    {/* Title */}
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                      {deal.title || 'Untitled Deal'}
                    </h3>

                    {/* Location */}
                    <div className="flex items-center space-x-2 text-gray-600 mb-2">
                      <IconMapPin className="w-4 h-4" />
                      <span className="text-sm">
                        {deal.state || 'N/A'}, {deal.country || 'N/A'}
                      </span>
                    </div>

                    {/* Category */}
                    {deal.category && (
                      <div className="flex items-center space-x-2 mb-2">
                        <IconTag className="w-4 h-4 text-gray-400" />
                        <Badge color="blue" variant="light">
                          {deal.category.name || 'N/A'}
                        </Badge>
                      </div>
                    )}

                    {/* Amount */}
                    <div className="flex items-center space-x-2 mb-3">
                      <IconCurrencyDollar className="w-4 h-4 text-green-600" />
                      <span className="text-lg font-bold text-green-600">
                        {formatCurrency(deal.amount)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                      <div className="text-xs text-gray-500">
                        Created: {formatDate(deal.createdAt)}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openEditModal(deal)}
                          className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                          title="Edit deal"
                        >
                          <IconEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openDeleteModal(deal)}
                          className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
                          title="Delete deal"
                        >
                          <IconTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
                <div className="text-sm text-gray-500">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} deals
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-2 border rounded-lg transition-colors ${
                          pagination.page === pageNum
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* Results count */}
            {!loading && !error && filteredDeals.length > 0 && (
              <div className="mt-4 text-sm text-gray-500">
                Showing {filteredDeals.length} of {deals.length} deal{deals.length === 1 ? '' : 's'}
                {searchTerm && ` matching "${searchTerm}"`}
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Deal Modal */}
      {addModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 my-8">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <IconPlus className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Create New Deal</h3>
                </div>
                <button
                  onClick={closeAddModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={creating}
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleCreateDeal} className="space-y-6">
                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Title */}
                  <div className="md:col-span-2">
                    <label htmlFor="add-title" className="block text-sm font-medium text-gray-700 mb-2">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="add-title"
                      name="title"
                      value={formData.title}
                      onChange={handleFormChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Image URL */}
                  <div className="md:col-span-2">
                    <label htmlFor="add-url" className="block text-sm font-medium text-gray-700 mb-2">
                      Image URL
                    </label>
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="url"
                        id="add-url"
                        name="url"
                        value={formData.url}
                        onChange={handleFormChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter image URL or select/upload from gallery"
                      />
                      <button
                        type="button"
                        onClick={() => openImageModal('add')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                        title="Select or upload image"
                      >
                        <IconPhoto className="w-4 h-4" />
                        <span className="hidden md:inline">Gallery</span>
                      </button>
                    </div>
                    {/* Image Preview */}
                    {formData.url && (
                      <div className="mt-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Preview:</label>
                        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                          <img
                            src={formData.url}
                            alt="Deal preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImage not found%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        </div>
                      </div>
                    )}
                    {!formData.url && (
                      <div className="mt-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Preview:</label>
                        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 flex items-center justify-center">
                          <div className="text-center text-gray-400">
                            <IconPhoto className="w-12 h-12 mx-auto mb-2" />
                            <p className="text-sm">No image URL provided</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* State */}
                  <div>
                    <label htmlFor="add-state" className="block text-sm font-medium text-gray-700 mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      id="add-state"
                      name="state"
                      value={formData.state}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Country */}
                  <div>
                    <label htmlFor="add-country" className="block text-sm font-medium text-gray-700 mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      id="add-country"
                      name="country"
                      value={formData.country}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Amount */}
                  <div>
                    <label htmlFor="add-amount" className="block text-sm font-medium text-gray-700 mb-2">
                      Amount <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      id="add-amount"
                      name="amount"
                      value={formData.amount}
                      onChange={handleFormChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label htmlFor="add-category" className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <div className="flex items-center space-x-2">
                      <select
                        id="add-category"
                        name="category"
                        value={formData.category}
                        onChange={handleFormChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select a category</option>
                        {categories.map((cat) => (
                          <option key={cat._id || cat.id} value={cat._id || cat.id}>
                            {cat.name} {cat.status === 'DEACTIVE' ? '(Inactive)' : ''}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => openCategoryModal('add')}
                        className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-1"
                        title="Manage categories"
                      >
                        <IconTag className="w-4 h-4" />
                        <IconPlus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="md:col-span-2">
                    <label htmlFor="add-status" className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      id="add-status"
                      name="status"
                      value={formData.status}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                    </select>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeAddModal}
                    disabled={creating}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {creating ? (
                      <>
                        <IconLoader2 className="w-4 h-4 animate-spin" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <IconPlus className="w-4 h-4" />
                        <span>Create Deal</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Deal Modal */}
      {editModal.isOpen && editModal.deal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 my-8">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <IconEdit className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Edit Deal</h3>
                </div>
                <button
                  onClick={closeEditModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={updating}
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleUpdateDeal} className="space-y-6">
                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Title */}
                  <div className="md:col-span-2">
                    <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 mb-2">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="edit-title"
                      name="title"
                      value={formData.title}
                      onChange={handleFormChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Image URL */}
                  <div className="md:col-span-2">
                    <label htmlFor="edit-url" className="block text-sm font-medium text-gray-700 mb-2">
                      Image URL
                    </label>
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="url"
                        id="edit-url"
                        name="url"
                        value={formData.url}
                        onChange={handleFormChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter image URL or select/upload from gallery"
                      />
                      <button
                        type="button"
                        onClick={() => openImageModal('edit')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                        title="Select or upload image"
                      >
                        <IconPhoto className="w-4 h-4" />
                        <span className="hidden md:inline">Gallery</span>
                      </button>
                    </div>
                    {/* Image Preview */}
                    {formData.url && (
                      <div className="mt-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Preview:</label>
                        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                          <img
                            src={formData.url}
                            alt="Deal preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImage not found%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        </div>
                      </div>
                    )}
                    {!formData.url && (
                      <div className="mt-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Preview:</label>
                        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 flex items-center justify-center">
                          <div className="text-center text-gray-400">
                            <IconPhoto className="w-12 h-12 mx-auto mb-2" />
                            <p className="text-sm">No image URL provided</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* State */}
                  <div>
                    <label htmlFor="edit-state" className="block text-sm font-medium text-gray-700 mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      id="edit-state"
                      name="state"
                      value={formData.state}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Country */}
                  <div>
                    <label htmlFor="edit-country" className="block text-sm font-medium text-gray-700 mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      id="edit-country"
                      name="country"
                      value={formData.country}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Amount */}
                  <div>
                    <label htmlFor="edit-amount" className="block text-sm font-medium text-gray-700 mb-2">
                      Amount <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      id="edit-amount"
                      name="amount"
                      value={formData.amount}
                      onChange={handleFormChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label htmlFor="edit-category" className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <div className="flex items-center space-x-2">
                      <select
                        id="edit-category"
                        name="category"
                        value={formData.category}
                        onChange={handleFormChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select a category</option>
                        {categories.map((cat) => (
                          <option key={cat._id || cat.id} value={cat._id || cat.id}>
                            {cat.name} {cat.status === 'DEACTIVE' ? '(Inactive)' : ''}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => openCategoryModal('add')}
                        className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-1"
                        title="Manage categories"
                      >
                        <IconTag className="w-4 h-4" />
                        <IconPlus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="md:col-span-2">
                    <label htmlFor="edit-status" className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      id="edit-status"
                      name="status"
                      value={formData.status}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="INACTIVE">INACTIVE</option>
                    </select>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    disabled={updating}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {updating ? (
                      <>
                        <IconLoader2 className="w-4 h-4 animate-spin" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <>
                        <IconEdit className="w-4 h-4" />
                        <span>Update Deal</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && deleteModal.deal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <IconAlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Delete Deal</h3>
                </div>
                <button
                  onClick={closeDeleteModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={deleting}
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="mb-6">
                <p className="text-gray-600 mb-4">
                  Are you sure you want to delete this deal? This action cannot be undone.
                </p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={deleteModal.deal.url || '/placeholder-image.jpg'}
                        alt={deleteModal.deal.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3C/svg%3E';
                        }}
                      />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {deleteModal.deal.title || 'Untitled Deal'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {deleteModal.deal.state || 'N/A'}, {deleteModal.deal.country || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Error in modal */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={closeDeleteModal}
                  disabled={deleting}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteDeal}
                  disabled={deleting}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {deleting ? (
                    <>
                      <IconLoader2 className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <IconTrash className="w-4 h-4" />
                      <span>Delete Deal</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {categoryModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    categoryModal.mode === 'add' ? 'bg-green-100' : 'bg-blue-100'
                  }`}>
                    {categoryModal.mode === 'add' ? (
                      <IconPlus className="w-6 h-6 text-green-600" />
                    ) : (
                      <IconEdit className="w-6 h-6 text-blue-600" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {categoryModal.mode === 'add' ? 'Create Category' : 'Edit Category'}
                  </h3>
                </div>
                <button
                  onClick={closeCategoryModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={creatingCategory || updatingCategory}
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={categoryModal.mode === 'add' ? handleCreateCategory : handleUpdateCategory} className="space-y-4">
                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                {/* Form Fields */}
                <div>
                  <label htmlFor="category-name" className="block text-sm font-medium text-gray-700 mb-2">
                    Category Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="category-name"
                    name="name"
                    value={categoryFormData.name}
                    onChange={handleCategoryFormChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter category name"
                  />
                </div>

                {/* Status (only for edit mode) */}
                {categoryModal.mode === 'edit' && (
                  <div>
                    <label htmlFor="category-status" className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      id="category-status"
                      name="status"
                      value={categoryFormData.status}
                      onChange={handleCategoryFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="DEACTIVE">DEACTIVE</option>
                    </select>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeCategoryModal}
                    disabled={creatingCategory || updatingCategory}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingCategory || updatingCategory}
                    className={`px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 ${
                      categoryModal.mode === 'add'
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {(creatingCategory || updatingCategory) ? (
                      <>
                        <IconLoader2 className="w-4 h-4 animate-spin" />
                        <span>{categoryModal.mode === 'add' ? 'Creating...' : 'Updating...'}</span>
                      </>
                    ) : (
                      <>
                        {categoryModal.mode === 'add' ? (
                          <>
                            <IconPlus className="w-4 h-4" />
                            <span>Create Category</span>
                          </>
                        ) : (
                          <>
                            <IconEdit className="w-4 h-4" />
                            <span>Update Category</span>
                          </>
                        )}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Category Delete Confirmation Modal */}
      {categoryDeleteModal.isOpen && categoryDeleteModal.category && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <IconAlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Delete Category</h3>
                </div>
                <button
                  onClick={closeCategoryDeleteModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={deletingCategory}
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="mb-6">
                <p className="text-gray-600 mb-4">
                  Are you sure you want to delete this category? This action cannot be undone.
                </p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <IconTag className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {categoryDeleteModal.category.name || 'Untitled Category'}
                      </div>
                      <div className="text-sm text-gray-500">
                        Status: {categoryDeleteModal.category.status || 'ACTIVE'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Error in modal */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={closeCategoryDeleteModal}
                  disabled={deletingCategory}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteCategory}
                  disabled={deletingCategory}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {deletingCategory ? (
                    <>
                      <IconLoader2 className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <IconTrash className="w-4 h-4" />
                      <span>Delete Category</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Categories Management Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Categories</h2>
            <p className="text-gray-600">Manage flight deal categories</p>
          </div>
          <button
            onClick={() => openCategoryModal('add')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <IconPlus className="w-4 h-4" />
            <span>New Category</span>
          </button>
        </div>

        {loadingCategories ? (
          <div className="flex items-center justify-center py-12">
            <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading categories...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12">
            <IconTag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
            <p className="text-gray-500">Create a category to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <div
                key={category._id || category.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <IconTag className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {category.name || 'Untitled Category'}
                      </div>
                      <Badge
                        color={category.status === 'ACTIVE' ? 'green' : 'gray'}
                        variant="light"
                        size="sm"
                      >
                        {category.status || 'ACTIVE'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-200">
                  <button
                    onClick={() => openCategoryModal('edit', category)}
                    className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                    title="Edit category"
                  >
                    <IconEdit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openCategoryDeleteModal(category)}
                    className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
                    title="Delete category"
                  >
                    <IconTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image Gallery Modal */}
      {imageModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 my-8">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <IconPhoto className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Image Gallery</h3>
                </div>
                <button
                  onClick={closeImageModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={uploadingImage}
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {/* Upload Section */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Upload New Image
                  </label>
                  <FileButton
                    onChange={handleImageUpload}
                    accept="image/*"
                    disabled={uploadingImage}
                  >
                    {(props) => (
                      <button
                        {...props}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {uploadingImage ? (
                          <>
                            <IconLoader2 className="w-4 h-4 animate-spin" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <IconUpload className="w-4 h-4" />
                            <span>Upload Image</span>
                          </>
                        )}
                      </button>
                    )}
                  </FileButton>
                </div>
                <p className="text-xs text-gray-500">
                  Select an image file to upload (JPG, PNG, GIF, etc.)
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                  {error}
                </div>
              )}

              {/* Success Message */}
              {successMessage && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
                  {successMessage}
                </div>
              )}

              {/* Images Grid */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowImageList(!showImageList)}
                  className="flex items-center justify-between w-full mb-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <h4 className="text-sm font-medium text-gray-700">Select from Existing Images</h4>
                  {showImageList ? (
                    <IconChevronUp className="w-5 h-5 text-gray-600" />
                  ) : (
                    <IconChevronDown className="w-5 h-5 text-gray-600" />
                  )}
                </button>
                
                {showImageList && (
                  <div className="transition-all duration-300">
                    {loadingImages ? (
                      <div className="flex items-center justify-center py-12">
                        <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
                        <span className="ml-3 text-gray-600">Loading images...</span>
                      </div>
                    ) : images.length === 0 ? (
                      <div className="text-center py-12">
                        <IconPhoto className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No images found</h3>
                        <p className="text-gray-500">Upload an image to get started</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-96 overflow-y-auto">
                        {images.map((image, index) => {
                          // Handle different image data structures
                          const imageUrl = image.url || image.imageUrl || image.path || image.src || image;
                          const imageId = image._id || image.id || image.key || index;
                          
                          return (
                            <div
                              key={imageId}
                              className="relative group cursor-pointer border border-gray-200 rounded-lg overflow-hidden hover:border-blue-500 hover:shadow-md transition-all"
                              onClick={() => handleImageSelect(imageUrl)}
                            >
                              <div className="aspect-square bg-gray-100">
                                <img
                                  src={imageUrl}
                                  alt={`Image ${index + 1}`}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImage not found%3C/text%3E%3C/svg%3E';
                                  }}
                                />
                              </div>
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                  <div className="bg-white rounded-full p-2">
                                    <IconPhoto className="w-5 h-5 text-blue-600" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeImageModal}
                  disabled={uploadingImage}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlightDeals;

