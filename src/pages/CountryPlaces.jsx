import React, { useState, useEffect, useCallback } from 'react';
import { IconCloudNetwork, IconPlus, IconEdit, IconTrash, IconLoader2, IconX, IconAlertTriangle, IconTag, IconUpload, IconPhoto, IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getCountryList, createCountryList, updateCountryList, deleteCountryList, getCountryListCategories, createCountryListCategory, updateCountryListCategory, deleteCountryListCategory, getImages, uploadImage } from '../Features/Auth/services/auth.service';
import { Badge, FileButton } from '@mantine/core';

const CountryPlaces = () => {
  const { token } = useGlobalContext();
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoryModal, setCategoryModal] = useState({ isOpen: false, mode: 'add', category: null });
  const [categoryDeleteModal, setCategoryDeleteModal] = useState({ isOpen: false, category: null });
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [updatingCategory, setUpdatingCategory] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    status: 'ACTIVE',
    images: ['', '', '', '', '', '', ''] // 7 images for the category
  });
  const [editingImageIndex, setEditingImageIndex] = useState(null);
  const [categoryImageModal, setCategoryImageModal] = useState({ isOpen: false, categoryId: null, imageIndex: null });
  const [imageModal, setImageModal] = useState({ isOpen: false, mode: 'add' });
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showImageList, setShowImageList] = useState(false);


  // Fetch categories function
  const fetchCategories = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingCategories(true);
      const response = await getCountryListCategories(token);

      if (response.status) {
        const categoriesData = response.data || [];
        const categoriesArray = Array.isArray(categoriesData) ? categoriesData : [];
        
        // Fetch countries for each category
        const categoriesWithCountries = await Promise.all(
          categoriesArray.map(async (category) => {
            const categoryId = category._id || category.id;
            
            try {
              // Fetch countries for this category
              const countriesResponse = await getCountryList(1, 100, token, categoryId);
              
              if (countriesResponse.status) {
                const countriesData = countriesResponse.data?.countries || countriesResponse.data?.data || [];
             
                return {
                  ...{categoryId: categoryId, categoryName: category.name},
                  countries: Array.isArray(countriesData) ? countriesData : []
                };
              } else {
                console.error(`Failed to fetch countries for category ${categoryId}:`, countriesResponse.message);
                return {
                  ...category,
                  countries: []
                };
              }
            } catch (err) {
              console.error(`Error fetching countries for category ${categoryId}:`, err);
              return {
                ...category,
                countries: []
              };
            }
          })
        );
        console.log('categoriesWithCountries', categoriesWithCountries)
        setCategories(categoriesWithCountries);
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
    if (token) {
      fetchCategories();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Toggle category accordion
  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };



  // Category Management Functions
  const openCategoryModal = (mode = 'add', category = null) => {
    setCategoryModal({ isOpen: true, mode, category });
    // Only set name for both add and edit
    setCategoryFormData({
      name: category?.name || '',
      status: 'ACTIVE',
      images: ['', '', '', '', '', '', '']
    });
    setError('');
    setSuccessMessage('');
  };

  const closeCategoryModal = () => {
    setCategoryModal({ isOpen: false, mode: 'add', category: null });
    setCategoryFormData({
      name: '',
      status: 'ACTIVE',
      images: ['', '', '', '', '', '', '']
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

      // Only send name when creating
      const categoryData = {
        name: categoryFormData.name
      };

      const response = await createCountryListCategory(categoryData, token);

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

      if (!categoryFormData.name) {
        setError('Category name is required');
        setUpdatingCategory(false);
        return;
      }

      const categoryId = categoryModal.category._id || categoryModal.category.id;
      // Only send name when updating
      const categoryData = {
        name: categoryFormData.name
      };
      
      const response = await updateCountryListCategory(categoryId, categoryData, token);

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
    setCategoryImageModal({ isOpen: false, categoryId: null, imageIndex: null });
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
  const handleImageSelect = async (imageUrl) => {
    if (categoryImageModal.isOpen && categoryImageModal.position) {
      // Handle country list item update or create
      const countryId = categoryImageModal.countryId;
      const categoryId = categoryImageModal.categoryId;
      const position = categoryImageModal.position;
      
      if (!token) {
        setError('Authentication required');
        return;
      }

      try {
        if (countryId) {
          // Update existing country list item
          const countryData = {
            url: imageUrl,
            status: 'ACTIVE',
            category: categoryId,
            position: position
          };

          const response = await updateCountryList(countryId, countryData, token);
          
          if (response.status) {
            setSuccessMessage('Country list item updated successfully');
            await fetchCategories();
            setTimeout(() => setSuccessMessage(''), 3000);
          } else {
            setError(response.message || 'Failed to update country list item');
          }
        } else {
          // Create new country list item
          const countryData = {
            url: imageUrl,
            status: 'ACTIVE',
            category: categoryId,
            title: null,
            position: position
          };

          const response = await createCountryList(countryData, token);
          
          if (response.status) {
            setSuccessMessage('Country list item created successfully');
            await fetchCategories();
            setTimeout(() => setSuccessMessage(''), 3000);
          } else {
            setError(response.message || 'Failed to create country list item');
          }
        }
        
        closeCategoryImageModal();
      } catch (err) {
        console.error('Error updating/creating country list item:', err);
        setError('An error occurred while updating/creating the country list item');
      }
    } else if (categoryImageModal.isOpen && categoryImageModal.imageIndex !== null) {
      // Update category image (legacy code for category images)
      const updatedImages = [...(categoryFormData.images || ['', '', '', '', '', '', ''])];
      updatedImages[categoryImageModal.imageIndex] = imageUrl;
      
      setCategoryFormData(prev => ({
        ...prev,
        images: updatedImages
      }));
      
      // If we have a category ID and we're updating from the main display, save directly
      if (categoryImageModal.categoryId && categoryModal.isOpen && categoryModal.category) {
        // Update the category in the background
        const categoryId = categoryModal.category._id || categoryModal.category.id;
        const categoryData = {
          name: categoryFormData.name,
          status: categoryFormData.status,
          images: updatedImages
        };
        
        try {
          const response = await updateCountryListCategory(categoryId, categoryData, token);
          if (response.status) {
            setSuccessMessage('Image updated successfully');
            await fetchCategories();
            setTimeout(() => setSuccessMessage(''), 3000);
          }
        } catch (err) {
          console.error('Error updating category image:', err);
        }
      }
      
      setCategoryImageModal({ isOpen: false, categoryId: null, imageIndex: null });
    } else {
      // Update country/place image
      setFormData(prev => ({
        ...prev,
        url: imageUrl
      }));
      closeImageModal();
    }
  };

  // Handle image upload
  const handleImageUpload = async (file) => {
    if (!token || !file) return;

    try {
      setUploadingImage(true);
      setError('');
      setSuccessMessage('');

      const response = await uploadImage(file, token);

      if (response.status) {
        // Get the image URL from the response
        // The API might return the URL in different formats, adjust as needed
        const imageUrl = response.data?.url || response.data?.imageUrl || response.data?.data?.url || response.data?.data?.imageUrl;
        
        if (imageUrl) {
          if (categoryImageModal.isOpen && categoryImageModal.position) {
            // Handle country list item update or create
            const countryId = categoryImageModal.countryId;
            const categoryId = categoryImageModal.categoryId;
            const position = categoryImageModal.position;
            
            try {
              if (countryId) {
                // Update existing country list item
                const countryData = {
                  url: imageUrl,
                  status: 'ACTIVE',
                  category: categoryId,
                  position: position
                };

                const updateResponse = await updateCountryList(countryId, countryData, token);
                
                if (updateResponse.status) {
                  setSuccessMessage('Image uploaded and country list item updated successfully');
                  await fetchCategories();
                } else {
                  setSuccessMessage('Image uploaded but update failed');
                }
              } else {
                // Create new country list item
                const countryData = {
                  url: imageUrl,
                  status: 'ACTIVE',
                  category: categoryId,
                  title: null,
                  position: position
                };

                const createResponse = await createCountryList(countryData, token);
                
                if (createResponse.status) {
                  setSuccessMessage('Image uploaded and country list item created successfully');
                  await fetchCategories();
                } else {
                  setSuccessMessage('Image uploaded but create failed');
                }
              }
              
              await fetchImages();
              setTimeout(() => {
                closeCategoryImageModal();
                setSuccessMessage('');
              }, 1000);
            } catch (err) {
              console.error('Error updating/creating country list item:', err);
              setSuccessMessage('Image uploaded but failed to update/create country list item');
            }
          } else if (categoryImageModal.isOpen && categoryImageModal.imageIndex !== null) {
            // Update category image
            const updatedImages = [...(categoryFormData.images || ['', '', '', '', '', '', ''])];
            updatedImages[categoryImageModal.imageIndex] = imageUrl;
            
            setCategoryFormData(prev => ({
              ...prev,
              images: updatedImages
            }));
            
            // Auto-save if category modal is open
            if (categoryImageModal.categoryId && categoryModal.isOpen && categoryModal.category) {
              const categoryId = categoryModal.category._id || categoryModal.category.id;
              const categoryData = {
                name: categoryFormData.name,
                status: categoryFormData.status,
                images: updatedImages
              };
              
              try {
                const saveResponse = await updateCountryListCategory(categoryId, categoryData, token);
                if (saveResponse.status) {
                  setSuccessMessage('Image uploaded and saved successfully');
                  await fetchCategories();
                } else {
                  setSuccessMessage('Image uploaded but save failed');
                }
              } catch (err) {
                console.error('Error saving category image:', err);
                setSuccessMessage('Image uploaded but save failed');
              }
            } else {
              setSuccessMessage('Image uploaded successfully');
            }
            
            await fetchImages();
            setTimeout(() => {
              setCategoryImageModal({ isOpen: false, categoryId: null, imageIndex: null });
              setSuccessMessage('');
            }, 1000);
          } else {
            // Update country/place image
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
          }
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

  // Open category image modal for specific image position
  const openCategoryImageModal = (countryId, categoryId, position) => {
    // countryId can be null/undefined if creating new country list item
    // categoryId is the category ID
    // position is the position (1-7)
    setCategoryImageModal({ 
      isOpen: true, 
      countryId: countryId || null, 
      categoryId: categoryId, 
      position: position 
    });
    setShowImageList(false);
    setError('');
    setSuccessMessage('');
    fetchImages();
  };

  // Close category image modal
  const closeCategoryImageModal = () => {
    setCategoryImageModal({ isOpen: false, countryId: null, categoryId: null, position: null, imageIndex: null });
    setShowImageList(false);
    setError('');
    setSuccessMessage('');
  };

  return (
    <div className="space-y-6"> 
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

      {/* Category Management Section */}
      <div className=" bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <IconTag className="w-6 h-6" />
              Country & Places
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
          <div className="space-y-6">
            {categories.map((category) => {
               const categoryCountries = category.countries || [];
              const isExpanded = expandedCategories.has(category.categoryId);
              console.log('main - categoryCountries', categoryCountries)
              return (
                <div key={category.categoryId} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  {/* Accordion Header */}
                  <div 
                    className="flex items-center justify-between p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleCategory(category.categoryId)}
                  >
                    <div className="flex items-center space-x-3">
                      {isExpanded ? (
                        <IconChevronUp className="w-5 h-5 text-gray-600" />
                      ) : (
                        <IconChevronDown className="w-5 h-5 text-gray-600" />
                      )}
                      <h3 className="text-lg font-semibold text-gray-900">{category.categoryName}</h3>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Find the full category object to edit
                          const fullCategory = categories.find(cat => cat.categoryId === category.categoryId);
                          if (fullCategory) {
                            // We need to find the original category with _id
                            // For now, we'll use categoryId as the ID
                            openCategoryModal('edit', { _id: category.categoryId, name: category.categoryName });
                          }
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <IconEdit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Find the full category object to delete
                          const fullCategory = categories.find(cat => cat.categoryId === category.categoryId);
                          if (fullCategory) {
                            openCategoryDeleteModal({ _id: category.categoryId, name: category.categoryName });
                          }
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <IconTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Accordion Content - 7 Images Grid Layout */}
                  {isExpanded && (
                    <div className="bg-gray-50 border-t border-gray-200 p-6">
                      <div className="md:grid grid-cols-10 gap-4">
                    {/* Left Column - 2 Large Images */}
                    <div className="col-span-5 hidden md:block space-y-2">
                        <div className="relative group">  
                        <img 
                          className="w-full h-72 object-cover rounded-2xl border-2 border-gray-200" 
                          src={categoryCountries.filter(country => country.position == 1)[0]?.url || 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg'} 
                          alt={`${categoryCountries.filter(country => country.position == 1)[0]?.title} - Image 1`}
                          onError={(e) => {
                            e.target.src = 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg';
                          }}
                        />
                        <button
                          onClick={() => openCategoryImageModal(categoryCountries.filter(country => country.position == 1)[0]?._id, category.categoryId, 1)}
                          className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100"
                        >
                          <IconUpload className="w-8 h-8 text-white" />
                        </button>
                      </div>
                        <div className="relative group"> 
                        <img 
                          className="w-full h-72 object-cover object-top rounded-2xl border-2 border-gray-200" 
                          src={categoryCountries.filter(country => country.position == 2)[0]?.url || 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg'} 
                          alt={`${categoryCountries.filter(country => country.position == 2)[0]?.title} - Image 2`}
                          onError={(e) => {
                            e.target.src = 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg';
                          }}
                        />
                        <button
                          onClick={() => openCategoryImageModal(categoryCountries.filter(country => country.position == 2)[0]?._id, category.categoryId, 2)}
                          className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100"
                        >
                          <IconUpload className="w-8 h-8 text-white" />
                        </button>
                      </div>
                    </div>
                    
                    {/* Right Column - 5 Images */}
                    <div className="col-span-5">
                      {/* Top 2x2 Grid */}
                      <div className="gap-2 flex flex-col gap-2">
                        <div className="flex gap-2">
                            <div className="relative group flex-1"> 
                            <img 
                              className="w-full h-32 object-cover rounded-2xl border-2 border-gray-200" 
                              src={categoryCountries.filter(country => country.position == 3)[0]?.url || 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg'} 
                              alt={`${categoryCountries.filter(country => country.position == 3)[0]?.title} - Image 3`}
                              onError={(e) => {
                                e.target.src = 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg';
                              }}
                            />
                            <button
                              onClick={() => openCategoryImageModal(categoryCountries.filter(country => country.position == 3)[0]?._id, category.categoryId, 3)}
                              className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100"
                            >
                              <IconUpload className="w-6 h-6 text-white" />
                            </button>
                          </div>
                          <div className="relative group flex-1"> 
                            <img 
                              className="w-full h-32 object-cover rounded-2xl border-2 border-gray-200" 
                              src={categoryCountries.filter(country => country.position == 4)[0]?.url || 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg'} 
                              alt={`${categoryCountries.filter(country => country.position == 4)[0]?.title} - Image 5`}
                              onError={(e) => {
                                e.target.src = 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg';
                              }}
                            />
                            <button
                              onClick={() => openCategoryImageModal(categoryCountries.filter(country => country.position == 4)[0]?._id, category.categoryId, 4)}
                              className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100"
                            >
                              <IconUpload className="w-6 h-6 text-white" />
                            </button>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <div className="relative group flex-1"> 
                            <img 
                              className="w-full h-32 object-cover rounded-2xl border-2 border-gray-200" 
                              src={categoryCountries.filter(country => country.position == 5)[0]?.url || 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg'} 
                              alt={`${categoryCountries.filter(country => country.position == 5)[0]?.title} - Image 4`}
                              onError={(e) => {
                                e.target.src = 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg';
                              }}
                            />
                            <button
                              onClick={() => openCategoryImageModal(categoryCountries.filter(country => country.position == 5)[0]?._id, category.categoryId, 5)}
                              className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100"
                            >
                              <IconUpload className="w-6 h-6 text-white" />
                            </button>
                          </div>
                          <div className="relative group flex-1"> 
                            <img 
                              className="w-full h-32 object-cover rounded-2xl border-2 border-gray-200" 
                              src={categoryCountries.filter(country => country.position == 6)[0]?.url || 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg'} 
                              alt={`${categoryCountries.filter(country => country.position == 6)[0]?.title} - Image 2`}
                              onError={(e) => {
                                e.target.src = 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg';
                              }}
                            />
                            <button
                              onClick={() => openCategoryImageModal(categoryCountries.filter(country => country.position == 6)[0]?._id, category.categoryId, 6)}
                              className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100"
                            >
                              <IconUpload className="w-6 h-6 text-white" />
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      {/* Bottom Large Image */}
                      <div className="relative group mt-2"> 
                        <img 
                          className="w-full h-72 object-cover rounded-2xl border-2 border-gray-200" 
                          src={categoryCountries.filter(country => country.position == 7)[0]?.url || 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg'} 
                          alt={`${categoryCountries.filter(country => country.position == 7)[0]?.title} - Image 7`}
                          onError={(e) => {
                            e.target.src = 'https://cdn.pixabay.com/photo/2017/02/16/02/54/coming-soon-2070393_1280.jpg';
                          }}
                        />
                        <button
                          onClick={() => openCategoryImageModal(categoryCountries.filter(country => country.position == 7)[0]?._id, category.categoryId, 7)}
                          className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100"
                        >
                          <IconUpload className="w-8 h-8 text-white" />
                        </button>
                      </div>
                    </div>
                  </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Modal */}
      {categoryModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between">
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
            <form onSubmit={categoryModal.mode === 'add' ? handleCreateCategory : handleUpdateCategory} className="p-6 space-y-4">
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

      {/* Category Image Gallery Modal */}
      {categoryImageModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 my-8">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <IconPhoto className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Select Image for Position {categoryImageModal.position || (categoryImageModal.imageIndex !== null ? categoryImageModal.imageIndex + 1 : 'N/A')}</h3>
                </div>
                <button
                  onClick={closeCategoryImageModal}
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
                  onClick={closeCategoryImageModal}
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

