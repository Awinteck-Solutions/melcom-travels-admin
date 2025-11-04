import React, { useState, useEffect, useCallback } from 'react';
import { IconCloudNetwork, IconPlus, IconSearch, IconFilter, IconEdit, IconTrash, IconLoader2, IconX, IconAlertTriangle, IconTag, IconUpload, IconPhoto, IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getCountryList, createCountryList, updateCountryList, deleteCountryList, getCountryListCategories, createCountryListCategory, updateCountryListCategory, deleteCountryListCategory, getImages, uploadImage } from '../Features/Auth/services/auth.service';
import { Badge, FileButton } from '@mantine/core';

const CountryPlaces = () => {
  const { token } = useGlobalContext();
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [addModal, setAddModal] = useState({ isOpen: false });
  const [editModal, setEditModal] = useState({ isOpen: false, country: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, country: null });
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoryModal, setCategoryModal] = useState({ isOpen: false, mode: 'add', category: null });
  const [categoryDeleteModal, setCategoryDeleteModal] = useState({ isOpen: false, category: null });
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [updatingCategory, setUpdatingCategory] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    status: 'ACTIVE'
  });
  const [imageModal, setImageModal] = useState({ isOpen: false, mode: 'add' });
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showImageList, setShowImageList] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  const [formData, setFormData] = useState({
    url: '',
    title: '',
    category: '',
    status: 'ACTIVE'
  });

  // Fetch countries function
  const fetchCountries = useCallback(async (page = 1, limit = 10) => {
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await getCountryList(page, limit, token);

      if (response.status) {
        const countriesData = response.data?.countries || response.data?.data || [];
        setCountries(Array.isArray(countriesData) ? countriesData : []);
        setPagination(response.data?.pagination || {
          page: page,
          limit: limit,
          total: countriesData.length,
          pages: 1
        });
      } else {
        setError(response.message || 'Failed to fetch countries');
      }
    } catch (err) {
      console.error('Error fetching countries:', err);
      setError('An error occurred while fetching countries');
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch categories function
  const fetchCategories = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingCategories(true);
      const response = await getCountryListCategories(token);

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
        const imagesData = response.data || [];
        setImages(Array.isArray(imagesData) ? imagesData : []);
      } else {
        console.error('Failed to fetch images:', response.message);
      }
    } catch (err) {
      console.error('Error fetching images:', err);
    } finally {
      setLoadingImages(false);
    }
  }, [token]);

  useEffect(() => {
    fetchCountries(pagination.page, pagination.limit);
    fetchCategories();
  }, [fetchCountries, fetchCategories]);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchCountries(newPage, pagination.limit);
    }
  };

  // Filter countries based on search term
  const filteredCountries = countries.filter(country => {
    const searchLower = searchTerm.toLowerCase();
    const title = (country.title || '').toLowerCase();
    const url = (country.url || '').toLowerCase();
    const categoryName = (country.category?.name || '').toLowerCase();
    
    return !searchTerm ||
      title.includes(searchLower) ||
      url.includes(searchLower) ||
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

  // Open add modal
  const openAddModal = () => {
    setAddModal({ isOpen: true });
    setFormData({
      url: '',
      title: '',
      category: '',
      status: 'ACTIVE'
    });
    setError('');
    setSuccessMessage('');
    fetchCategories();
  };

  // Close add modal
  const closeAddModal = () => {
    setAddModal({ isOpen: false });
    setFormData({
      url: '',
      title: '',
      category: '',
      status: 'ACTIVE'
    });
  };

  // Open edit modal
  const openEditModal = (country) => {
    setEditModal({ isOpen: true, country });
    setFormData({
      url: country.url || '',
      title: country.title || '',
      category: country.category?._id || country.category || '',
      status: country.status || 'ACTIVE'
    });
    setError('');
    setSuccessMessage('');
    fetchCategories();
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ isOpen: false, country: null });
    setFormData({
      url: '',
      title: '',
      category: '',
      status: 'ACTIVE'
    });
  };

  // Open delete modal
  const openDeleteModal = (country) => {
    setDeleteModal({ isOpen: true, country });
    setError('');
    setSuccessMessage('');
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, country: null });
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle create country
  const handleCreateCountry = async (e) => {
    e.preventDefault();
    
    if (!token) return;

    try {
      setCreating(true);
      setError('');
      setSuccessMessage('');

      const countryData = {
        url: formData.url,
        title: formData.title,
        category: formData.category || null,
        status: formData.status
      };

      if (!countryData.title) {
        setError('Title is required');
        setCreating(false);
        return;
      }

      const response = await createCountryList(countryData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Country created successfully');
        closeAddModal();
        await fetchCountries(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to create country');
      }
    } catch (err) {
      console.error('Error creating country:', err);
      setError('An error occurred while creating the country');
    } finally {
      setCreating(false);
    }
  };

  // Handle update country
  const handleUpdateCountry = async (e) => {
    e.preventDefault();
    
    if (!editModal.country || !token) return;

    try {
      setUpdating(true);
      setError('');
      setSuccessMessage('');

      const countryId = editModal.country._id || editModal.country.id;

      const countryData = {
        url: formData.url,
        title: formData.title,
        category: formData.category || null,
        status: formData.status
      };

      const response = await updateCountryList(countryId, countryData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Country updated successfully');
        closeEditModal();
        await fetchCountries(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update country');
      }
    } catch (err) {
      console.error('Error updating country:', err);
      setError('An error occurred while updating the country');
    } finally {
      setUpdating(false);
    }
  };

  // Handle delete country
  const handleDeleteCountry = async () => {
    if (!deleteModal.country || !token) return;

    try {
      setDeleting(true);
      setError('');
      setSuccessMessage('');

      const countryId = deleteModal.country._id || deleteModal.country.id;

      const response = await deleteCountryList(countryId, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Country deleted successfully');
        closeDeleteModal();
        await fetchCountries(pagination.page, pagination.limit);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to delete country');
      }
    } catch (err) {
      console.error('Error deleting country:', err);
      setError('An error occurred while deleting the country');
    } finally {
      setDeleting(false);
    }
  };

  // Category Management Functions
  const openCategoryModal = (mode = 'add', category = null) => {
    setCategoryModal({ isOpen: true, mode, category });
    setCategoryFormData({
      name: category?.name || '',
      status: category?.status || 'ACTIVE'
    });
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

      if (!categoryFormData.name) {
        setError('Category name is required');
        setCreatingCategory(false);
        return;
      }

      const response = await createCountryListCategory(categoryFormData, token);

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
      const response = await updateCountryListCategory(categoryId, categoryFormData, token);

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
      const response = await deleteCountryListCategory(categoryId, token);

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

  // Image Management Functions
  const openImageModal = (mode = 'add') => {
    setImageModal({ isOpen: true, mode });
    setShowImageList(false);
    setError('');
    setSuccessMessage('');
    fetchImages();
  };

  const closeImageModal = () => {
    setImageModal({ isOpen: false, mode: 'add' });
    setShowImageList(false);
    setError('');
    setSuccessMessage('');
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
      setSuccessMessage('');

      const formDataToSend = new FormData();
      formDataToSend.append('image', file);

      const response = await uploadImage(formDataToSend, token);

      if (response.status) {
        // Get the image URL from the response
        // The API might return the URL in different formats, adjust as needed
        const imageUrl = response.data?.url || response.data?.imageUrl || response.data?.data?.url || response.data?.data?.imageUrl || response.data;
        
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <IconCloudNetwork className="w-7 h-7" />
            Country & Places
          </h1>
          <p className="text-gray-600 mt-1">Manage country and place listings</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <IconPlus className="w-5 h-5" />
          <span>New Country/Place</span>
        </button>
      </div>

      {/* Success/Error Messages */}
      {(successMessage || error) && (
        <div className={`p-4 rounded-lg ${successMessage ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {successMessage ? (
                <IconAlertTriangle className="w-5 h-5" />
              ) : (
                <IconAlertTriangle className="w-5 h-5" />
              )}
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

      {/* Search and Filter */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search countries/places..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Countries List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading countries...</span>
        </div>
      ) : filteredCountries.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <IconCloudNetwork className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No countries found</h3>
          <p className="text-gray-500">Get started by adding a new country or place.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCountries.map((country) => (
              <div key={country._id || country.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{country.title || 'N/A'}</h3>
                    {country.category && (
                      <Badge color={country.category.status === 'ACTIVE' ? 'green' : 'gray'} className="mb-2">
                        {country.category.name || country.category}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => openEditModal(country)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <IconEdit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => openDeleteModal(country)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <IconTrash className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">URL:</span>
                    <span className="truncate">{country.url || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">Status:</span>
                    <Badge color={country.status === 'ACTIVE' ? 'green' : 'gray'}>
                      {country.status || 'N/A'}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">Created:</span>
                    <span>{formatDate(country.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4">
              <div className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} countries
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

      {/* Add Country Modal */}
      {addModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Add New Country/Place</h2>
              <button
                onClick={closeAddModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreateCountry} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    name="url"
                    value={formData.url}
                    onChange={handleFormChange}
                    placeholder="Enter image URL or select from gallery"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => openImageModal('add')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Gallery
                  </button>
                </div>
                {formData.url && (
                  <div className="mt-2">
                    <img
                      src={formData.url}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg border border-gray-200"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x200?text=Image+Not+Found';
                      }}
                    />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter country/place title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <div className="flex items-center space-x-2">
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat._id || cat.id} value={cat._id || cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openCategoryModal('add')}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    <IconTag className="w-5 h-5" />
                  </button>
                </div>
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

      {/* Edit Country Modal */}
      {editModal.isOpen && editModal.country && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Edit Country/Place</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleUpdateCountry} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    name="url"
                    value={formData.url}
                    onChange={handleFormChange}
                    placeholder="Enter image URL or select from gallery"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => openImageModal('edit')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Gallery
                  </button>
                </div>
                {formData.url && (
                  <div className="mt-2">
                    <img
                      src={formData.url}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg border border-gray-200"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x200?text=Image+Not+Found';
                      }}
                    />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  required
                  placeholder="Enter country/place title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <div className="flex items-center space-x-2">
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleFormChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat._id || cat.id} value={cat._id || cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => openCategoryModal('add')}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    <IconTag className="w-5 h-5" />
                  </button>
                </div>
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
      {deleteModal.isOpen && deleteModal.country && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <IconAlertTriangle className="w-8 h-8 text-red-600" />
              <h2 className="text-xl font-bold text-gray-900">Delete Country/Place</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{deleteModal.country.title}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCountry}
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

      {/* Category Management Section */}
      <div className="mt-12 bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <IconTag className="w-6 h-6" />
              Category Management
            </h2>
            <p className="text-gray-600 mt-1">Manage country and place categories</p>
          </div>
          <button
            onClick={() => openCategoryModal('add')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <IconPlus className="w-5 h-5" />
            <span>New Category</span>
          </button>
        </div>

        {loadingCategories ? (
          <div className="flex items-center justify-center py-8">
            <IconLoader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading categories...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-8">
            <IconTag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No categories found. Create your first category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <div key={category._id || category.id} className="bg-gray-50 rounded-lg border border-gray-200 p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{category.name}</h3>
                  <Badge color={category.status === 'ACTIVE' ? 'green' : 'gray'} className="mt-1">
                    {category.status || 'N/A'}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => openCategoryModal('edit', category)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <IconEdit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openCategoryDeleteModal(category)}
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

      {/* Category Modal */}
      {categoryModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                {categoryModal.mode === 'add' ? 'Add' : 'Edit'} Category
              </h2>
              <button
                onClick={closeCategoryModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <IconX className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={categoryModal.mode === 'add' ? handleCreateCategory : handleUpdateCategory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={categoryFormData.name}
                  onChange={handleCategoryFormChange}
                  required
                  placeholder="Enter category name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={categoryFormData.status}
                  onChange={handleCategoryFormChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeCategoryModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={categoryModal.mode === 'add' ? creatingCategory : updatingCategory}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {(categoryModal.mode === 'add' ? creatingCategory : updatingCategory) && <IconLoader2 className="w-4 h-4 animate-spin" />}
                  <span>{categoryModal.mode === 'add' ? (creatingCategory ? 'Creating...' : 'Create') : (updatingCategory ? 'Updating...' : 'Update')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Delete Modal */}
      {categoryDeleteModal.isOpen && categoryDeleteModal.category && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <IconAlertTriangle className="w-8 h-8 text-red-600" />
              <h2 className="text-xl font-bold text-gray-900">Delete Category</h2>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{categoryDeleteModal.category.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={closeCategoryDeleteModal}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCategory}
                disabled={deletingCategory}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {deletingCategory && <IconLoader2 className="w-4 h-4 animate-spin" />}
                <span>{deletingCategory ? 'Deleting...' : 'Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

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

export default CountryPlaces;

