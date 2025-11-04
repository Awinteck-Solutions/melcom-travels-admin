import React, { useState, useEffect, useCallback } from 'react';
import { IconArticle, IconPlus, IconSearch, IconFilter, IconEdit, IconTrash, IconLoader2, IconX, IconEye, IconHeart, IconClock, IconAlertTriangle, IconPhoto, IconUpload, IconChevronDown, IconChevronUp, IconTag } from '@tabler/icons-react';
import { useGlobalContext } from '../context/GlobalContext';
import { getBlogs, createBlog, updateBlog, deleteBlog, getImages, uploadImage, getBlogCategories, createBlogCategory, updateBlogCategory, deleteBlogCategory } from '../Features/Auth/services/auth.service';
import { RichTextEditor } from '@mantine/tiptap';
import { useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Link } from '@tiptap/extension-link';
import { Badge, Group, PillsInput, Pill, FileButton } from '@mantine/core';

const Blogs = () => {
  const { token } = useGlobalContext();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModal, setFilterModal] = useState({ isOpen: false });
  const [addModal, setAddModal] = useState({ isOpen: false });
  const [editModal, setEditModal] = useState({ isOpen: false, blog: null });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, blog: null });
  const [imageModal, setImageModal] = useState({ isOpen: false, mode: 'add' }); // 'add' or 'edit'
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showImageList, setShowImageList] = useState(false); // Toggle for image list visibility
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [categoryModal, setCategoryModal] = useState({ isOpen: false, mode: 'add', category: null }); // 'add' or 'edit'
  const [categoryDeleteModal, setCategoryDeleteModal] = useState({ isOpen: false, category: null });
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [updatingCategory, setUpdatingCategory] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    description: '',
    status: 'ACTIVE'
  });
  const [filters, setFilters] = useState({
    category: '',
    status: ''
  });
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    category: '',
    author: '',
    imageUrl: '',
    tags: [],
    readTime: '',
    status: 'PUBLISHED'
  });

  // RichTextEditor for Excerpt (Add Modal)
  const excerptEditorAdd = useEditor({
    extensions: [StarterKit, Link],
    content: '',
    onUpdate: ({ editor }) => {
      setFormData(prev => ({
        ...prev,
        excerpt: editor.getHTML()
      }));
    }
  });

  // RichTextEditor for Excerpt (Edit Modal)
  const excerptEditorEdit = useEditor({
    extensions: [StarterKit, Link],
    content: '',
    onUpdate: ({ editor }) => {
      setFormData(prev => ({
        ...prev,
        excerpt: editor.getHTML()
      }));
    }
  });

  // RichTextEditor for Content (Add Modal)
  const contentEditorAdd = useEditor({
    extensions: [StarterKit, Link],
    content: '',
    onUpdate: ({ editor }) => {
      setFormData(prev => ({
        ...prev,
        content: editor.getHTML()
      }));
    }
  });

  // RichTextEditor for Content (Edit Modal)
  const contentEditorEdit = useEditor({
    extensions: [StarterKit, Link],
    content: '',
    onUpdate: ({ editor }) => {
      setFormData(prev => ({
        ...prev,
        content: editor.getHTML()
      }));
    }
  });

  // Fetch blogs function
  const fetchBlogs = useCallback(async () => {
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const response = await getBlogs(token);
      
      if (response.status) {
        // API returns: { success, data: [blogs], pagination: {...}, message }
        const blogsData = response.data?.blogs || response.data?.data || [];
        setBlogs(Array.isArray(blogsData) ? blogsData : []);
      } else {
        setError(response.message || 'Failed to fetch blogs');
      }
    } catch (err) {
      console.error('Error fetching blogs:', err);
      setError('An error occurred while fetching blogs');
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch categories function
  const fetchCategories = useCallback(async () => {
    if (!token) return;

    try {
      setLoadingCategories(true);
      const response = await getBlogCategories(token);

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

  // Fetch blogs on component mount
  useEffect(() => {
    fetchBlogs();
    fetchCategories();
  }, [fetchBlogs, fetchCategories]);

  // Filter blogs based on search term and filters
  const filteredBlogs = blogs.filter(blog => {
    // Search filter
    const searchLower = searchTerm.toLowerCase();
    const title = (blog.title || '').toLowerCase();
    const excerpt = (blog.excerpt || '').toLowerCase();
    const author = (blog.author || '').toLowerCase();
    const category = (blog.category?.name || blog.category || '').toLowerCase();
    const tags = (blog.tags || []).join(' ').toLowerCase();
    const matchesSearch = !searchTerm || 
      title.includes(searchLower) || 
      excerpt.includes(searchLower) || 
      author.includes(searchLower) || 
      category.includes(searchLower) ||
      tags.includes(searchLower);
    
        // Category filter
        const blogCategoryName = blog.category?.name || blog.category || '';
        const blogCategoryId = blog.category?.id || blog.category?._id || blog.category || '';
        const matchesCategory = !filters.category || 
          blogCategoryName === filters.category || 
          blogCategoryId === filters.category;
    
    // Status filter
    const matchesStatus = !filters.status || blog.status === filters.status;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Get unique categories from blogs (for filter dropdown - using category names)
  const blogCategories = [...new Set(blogs.map(blog => blog.category?.name || blog.category).filter(Boolean))];

  // Open filter modal
  const openFilterModal = () => {
    setFilterModal({ isOpen: true });
  };

  // Close filter modal
  const closeFilterModal = () => {
    setFilterModal({ isOpen: false });
  };

  // Handle filter change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      category: '',
      status: ''
    });
  };

  // Check if filters are active
  const hasActiveFilters = filters.category || filters.status;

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

  // Strip HTML tags for excerpt display
  const stripHtml = (html) => {
    if (!html) return '';
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  // Open add modal
  const openAddModal = () => {
    setAddModal({ isOpen: true });
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      category: '',
      author: '',
      imageUrl: '',
      tags: [],
      readTime: '',
      status: 'PUBLISHED'
    });
    // Reset content editor
    if (contentEditorAdd) {
      contentEditorAdd.commands.setContent('');
    }
    setTagInput('');
    setError('');
    setSuccessMessage('');
    fetchCategories(); // Refresh categories when opening modal
  };

  // Close add modal
  const closeAddModal = () => {
    setAddModal({ isOpen: false });
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      category: '',
      author: '',
      imageUrl: '',
      tags: [],
      readTime: '',
      status: 'PUBLISHED'
    });
    // Reset content editor
    if (contentEditorAdd) {
      contentEditorAdd.commands.setContent('');
    }
    setTagInput('');
  };

  // Open edit modal
  const openEditModal = (blog) => {
    setEditModal({ isOpen: true, blog });
    const contentContent = blog.content || '';
    setFormData({
      title: blog.title || '',
      content: contentContent,
      excerpt: '',
      category: blog.category?._id || blog.category?.id || blog.category || '',
      author: blog.author || '',
      imageUrl: blog.imageUrl || '',
      tags: [],
      readTime: blog.readTime || '',
      status: blog.status || 'PUBLISHED'
    });
    // Set content editor content
    if (contentEditorEdit) {
      contentEditorEdit.commands.setContent(contentContent);
    }
    setTagInput('');
    setError('');
    setSuccessMessage('');
    fetchCategories(); // Refresh categories when opening modal
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModal({ isOpen: false, blog: null });
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      category: '',
      author: '',
      imageUrl: '',
      tags: [],
      readTime: '',
      status: 'PUBLISHED'
    });
    // Reset content editor
    if (contentEditorEdit) {
      contentEditorEdit.commands.setContent('');
    }
    setTagInput('');
  };

  // Open delete modal
  const openDeleteModal = (blog) => {
    setDeleteModal({ isOpen: true, blog });
    setError('');
    setSuccessMessage('');
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, blog: null });
  };

  // Handle form change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle adding a tag
  const addTag = () => {
    if (tagInput && tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  // Handle removing a tag
  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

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
      imageUrl: imageUrl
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
            imageUrl: imageUrl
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

  // Category Management Functions
  const openCategoryModal = (mode = 'add', category = null) => {
    setCategoryModal({ isOpen: true, mode, category });
    if (category) {
      setCategoryFormData({
        name: category.name || '',
        description: category.description || '',
        status: category.status || 'ACTIVE'
      });
    } else {
      setCategoryFormData({
        name: '',
        description: '',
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
      description: '',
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
        name: categoryFormData.name,
        description: categoryFormData.description,
        status: categoryFormData.status
      };

      if (!categoryData.name) {
        setError('Category name is required');
        setCreatingCategory(false);
        return;
      }

      const response = await createBlogCategory(categoryData, token);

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

      const categoryId = categoryModal.category.id || categoryModal.category._id;
      const categoryData = {
        name: categoryFormData.name,
        description: categoryFormData.description,
        status: categoryFormData.status
      };

      const response = await updateBlogCategory(categoryId, categoryData, token);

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

      const categoryId = categoryDeleteModal.category.id || categoryDeleteModal.category._id;
      const response = await deleteBlogCategory(categoryId, token);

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

  // Handle create blog
  const handleCreateBlog = async (e) => {
    e.preventDefault();
    
    if (!token) return;

    try {
      setCreating(true);
      setError('');
      setSuccessMessage('');

      // Prepare blog data
      const blogData = {
        title: formData.title,
        content: formData.content,
        category: formData.category,
        author: formData.author,
        imageUrl: formData.imageUrl,
        readTime: parseInt(formData.readTime) || 0,
        status: formData.status
      };

      // Validate required fields
      if (!blogData.title || !blogData.content) {
        setError('Title and content are required');
        setCreating(false);
        return;
      }

      const response = await createBlog(blogData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Blog created successfully');
        closeAddModal();
        await fetchBlogs();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to create blog');
      }
    } catch (err) {
      console.error('Error creating blog:', err);
      setError('An error occurred while creating the blog');
    } finally {
      setCreating(false);
    }
  };

  // Handle update blog
  const handleUpdateBlog = async (e) => {
    e.preventDefault();
    
    if (!editModal.blog || !token) return;

    try {
      setUpdating(true);
      setError('');
      setSuccessMessage('');

      const blogId = editModal.blog.id || editModal.blog._id;

      // Prepare blog data
      const blogData = {
        title: formData.title,
        content: formData.content,
        excerpt: formData.excerpt,
        category: formData.category,
        author: formData.author,
        imageUrl: formData.imageUrl,
        tags: Array.isArray(formData.tags) ? formData.tags.filter(Boolean) : [],
        readTime: parseInt(formData.readTime) || 0,
        status: formData.status
      };

      const response = await updateBlog(blogId, blogData, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Blog updated successfully');
        closeEditModal();
        await fetchBlogs();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to update blog');
      }
    } catch (err) {
      console.error('Error updating blog:', err);
      setError('An error occurred while updating the blog');
    } finally {
      setUpdating(false);
    }
  };

  // Handle delete blog
  const handleDeleteBlog = async () => {
    if (!deleteModal.blog || !token) return;

    try {
      setDeleting(true);
      setError('');
      setSuccessMessage('');

      const blogId = deleteModal.blog.id || deleteModal.blog._id;
      const response = await deleteBlog(blogId, token);

      if (response.status) {
        setSuccessMessage(response.message || 'Blog deleted successfully');
        closeDeleteModal();
        await fetchBlogs();
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError(response.message || 'Failed to delete blog');
      }
    } catch (err) {
      console.error('Error deleting blog:', err);
      setError('An error occurred while deleting the blog');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Management</h1>
          <p className="text-gray-600">Manage blog posts and content</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <IconPlus className="w-4 h-4" />
          <span>New Post</span>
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
              placeholder="Search blogs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button 
            onClick={openFilterModal}
            className={`flex items-center space-x-2 px-4 py-2 border rounded-lg transition-colors ${
              hasActiveFilters 
                ? 'border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100' 
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <IconFilter className="w-4 h-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="ml-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {[filters.category, filters.status].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <IconLoader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading blogs...</span>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Try again
            </button>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="text-center py-12">
            <IconArticle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || hasActiveFilters ? 'No blogs found' : 'No blogs'}
            </h3>
            <p className="text-gray-500">
              {searchTerm || hasActiveFilters
                ? 'Try adjusting your search terms or filters' 
                : 'There are no blogs in the system'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBlogs.map((blog) => (
              <div key={blog.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                {/* Blog Image */}
                <div className="relative h-48 bg-gray-200">
                  <img
                    src={blog.imageUrl || '/placeholder-image.jpg'}
                    alt={blog.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3ENo Image%3C/text%3E%3C/svg%3E';
                    }}
                  />
                  <div className="absolute top-2 right-2">
                    <Badge
                      variant="filled"
                      color={blog.status === 'PUBLISHED' ? 'green' : 'gray'}
                      size="sm"
                    >
                      {blog.status || 'DRAFT'}
                    </Badge>
                  </div>
                </div>

                {/* Blog Content */}
                <div className="p-4">
                  {/* Category */}
                  {blog.category && (
                    <Badge
                      variant="light"
                      color="blue"
                      size="sm"
                      mb="xs"
                    >
                      {blog.category?.name || blog.category || 'No category'}
                    </Badge>
                  )}

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {blog.title || 'Untitled'}
                  </h3>

                  {/* Excerpt */}
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {stripHtml(blog.excerpt || blog.content || '').substring(0, 100)}
                    {stripHtml(blog.excerpt || blog.content || '').length > 100 ? '...' : ''}
                  </p>

                  {/* Tags */}
                  {blog.tags && blog.tags.length > 0 && (
                    <Group gap={6} mb="sm">
                      {blog.tags.slice(0, 3).map((tag, index) => (
                        <Badge
                          key={index}
                          variant="light"
                          color="gray"
                          size="sm"
                        >
                          {tag}
                        </Badge>
                      ))}
                      {blog.tags.length > 3 && (
                        <Badge
                          variant="dot"
                          color="gray"
                          size="sm"
                        >
                          +{blog.tags.length - 3} more
                        </Badge>
                      )}
                    </Group>
                  )}

                  {/* Stats */}
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <IconEye className="w-4 h-4" />
                        <span>{blog.views || 0}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <IconHeart className="w-4 h-4" />
                        <span>{blog.likes || 0}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <IconClock className="w-4 h-4" />
                        <span>{blog.readTime || 0} min</span>
                      </div>
                    </div>
                  </div>

                  {/* Author and Date */}
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3 pt-3 border-t border-gray-200">
                    <span>By {blog.author || 'Unknown'}</span>
                    <span>{formatDate(blog.createdAt)}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-200">
                    <button 
                      onClick={() => openEditModal(blog)}
                      className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                      title="Edit blog"
                    >
                      <IconEdit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => openDeleteModal(blog)}
                      className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors"
                      title="Delete blog"
                    >
                      <IconTrash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results count */}
        {!loading && !error && filteredBlogs.length > 0 && (
          <div className="mt-4 text-sm text-gray-500">
            Showing {filteredBlogs.length} of {blogs.length} {blogs.length === 1 ? 'blog' : 'blogs'}
            {searchTerm && ` matching "${searchTerm}"`}
            {hasActiveFilters && (
              <span className="ml-2">
                (filtered by {filters.category && `category: ${filters.category}`} {filters.category && filters.status && ', '} {filters.status && `status: ${filters.status}`})
              </span>
            )}
          </div>
        )}
      </div>

      {/* Filter Modal */}
      {filterModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <IconFilter className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Filter Blogs</h3>
                </div>
                <button
                  onClick={closeFilterModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <IconX className="w-5 h-5" />
                </button>
              </div>

              {/* Filter Form */}
              <div className="space-y-4">
                {/* Category Filter */}
                <div>
                  <label htmlFor="filter-category" className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    id="filter-category"
                    name="category"
                    value={filters.category}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">All Categories</option>
                    {blogCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div>
                  <label htmlFor="filter-status" className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    id="filter-status"
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">All Statuses</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
              </div>

              {/* Active Filters Display */}
              {hasActiveFilters && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-2">Active Filters:</p>
                  <div className="flex flex-wrap gap-2">
                    {filters.category && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Category: {filters.category}
                        <button
                          onClick={() => setFilters(prev => ({ ...prev, category: '' }))}
                          className="ml-1 hover:text-blue-900"
                        >
                          <IconX className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {filters.status && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Status: {filters.status}
                        <button
                          onClick={() => setFilters(prev => ({ ...prev, status: '' }))}
                          className="ml-1 hover:text-blue-900"
                        >
                          <IconX className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!hasActiveFilters}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={closeFilterModal}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Blog Modal */}
      {addModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 my-8">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <IconPlus className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Create New Blog</h3>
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
              <form onSubmit={handleCreateBlog} className="space-y-6">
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
                          <option key={cat.id || cat._id} value={cat.id || cat._id}>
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

                  {/* Author */}
                  <div>
                    <label htmlFor="add-author" className="block text-sm font-medium text-gray-700 mb-2">
                      Author
                    </label>
                    <input
                      type="text"
                      id="add-author"
                      name="author"
                      value={formData.author}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Image URL */}
                  <div className="md:col-span-2">
                    <label htmlFor="add-imageUrl" className="block text-sm font-medium text-gray-700 mb-2">
                      Image URL
                    </label>
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="url"
                        id="add-imageUrl"
                        name="imageUrl"
                        value={formData.imageUrl}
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
                    {formData.imageUrl && (
                      <div className="mt-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Preview:</label>
                        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                          <img
                            src={formData.imageUrl}
                            alt="Blog preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImage not found%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        </div>
                      </div>
                    )}
                    {!formData.imageUrl && (
                      <div className="mt-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Preview:</label>
                        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 flex items-center justify-center">
                          <div className="text-center text-gray-400">
                            <IconArticle className="w-12 h-12 mx-auto mb-2" />
                            <p className="text-sm">No image URL provided</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Read Time */}
                  <div>
                    <label htmlFor="add-readTime" className="block text-sm font-medium text-gray-700 mb-2">
                      Read Time (minutes)
                    </label>
                    <input
                      type="number"
                      id="add-readTime"
                      name="readTime"
                      value={formData.readTime}
                      onChange={handleFormChange}
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Status */}
                  <div>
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
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                    </select>
                  </div>

                  {/* Content */}
                  <div className="md:col-span-2">
                    <label htmlFor="add-content" className="block text-sm font-medium text-gray-700 mb-2">
                      Content <span className="text-red-500">*</span>
                    </label>
                    <RichTextEditor editor={contentEditorAdd}>
                      <RichTextEditor.Toolbar sticky stickyOffset={60}>
                        <RichTextEditor.ControlsGroup>
                          <RichTextEditor.Bold />
                          <RichTextEditor.Italic />
                          <RichTextEditor.Underline />
                          <RichTextEditor.Strikethrough />
                          <RichTextEditor.ClearFormatting />
                          <RichTextEditor.Highlight />
                        </RichTextEditor.ControlsGroup>

                        <RichTextEditor.ControlsGroup>
                          <RichTextEditor.H1 />
                          <RichTextEditor.H2 />
                          <RichTextEditor.H3 />
                          <RichTextEditor.H4 />
                        </RichTextEditor.ControlsGroup>

                        <RichTextEditor.ControlsGroup>
                          <RichTextEditor.Blockquote />
                          <RichTextEditor.Hr />
                          <RichTextEditor.BulletList />
                          <RichTextEditor.OrderedList />
                        </RichTextEditor.ControlsGroup>

                        <RichTextEditor.ControlsGroup>
                          <RichTextEditor.Link />
                          <RichTextEditor.Unlink />
                        </RichTextEditor.ControlsGroup>
                      </RichTextEditor.Toolbar>

                      <RichTextEditor.Content />
                    </RichTextEditor>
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
                        <span>Create Blog</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Blog Modal */}
      {editModal.isOpen && editModal.blog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 my-8">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <IconEdit className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Edit Blog</h3>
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
              <form onSubmit={handleUpdateBlog} className="space-y-6">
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
                          <option key={cat.id || cat._id} value={cat.id || cat._id}>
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

                  {/* Author */}
                  <div>
                    <label htmlFor="edit-author" className="block text-sm font-medium text-gray-700 mb-2">
                      Author
                    </label>
                    <input
                      type="text"
                      id="edit-author"
                      name="author"
                      value={formData.author}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Image URL */}
                  <div className="md:col-span-2">
                    <label htmlFor="edit-imageUrl" className="block text-sm font-medium text-gray-700 mb-2">
                      Image URL
                    </label>
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="url"
                        id="edit-imageUrl"
                        name="imageUrl"
                        value={formData.imageUrl}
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
                    {formData.imageUrl && (
                      <div className="mt-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Preview:</label>
                        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                          <img
                            src={formData.imageUrl}
                            alt="Blog preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3EImage not found%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        </div>
                      </div>
                    )}
                    {!formData.imageUrl && (
                      <div className="mt-2">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Preview:</label>
                        <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 flex items-center justify-center">
                          <div className="text-center text-gray-400">
                            <IconArticle className="w-12 h-12 mx-auto mb-2" />
                            <p className="text-sm">No image URL provided</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Read Time */}
                  <div>
                    <label htmlFor="edit-readTime" className="block text-sm font-medium text-gray-700 mb-2">
                      Read Time (minutes)
                    </label>
                    <input
                      type="number"
                      id="edit-readTime"
                      name="readTime"
                      value={formData.readTime}
                      onChange={handleFormChange}
                      min="0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Status */}
                  <div>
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
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                    </select>
                  </div>

                  {/* Content */}
                  <div className="md:col-span-2">
                    <label htmlFor="edit-content" className="block text-sm font-medium text-gray-700 mb-2">
                      Content <span className="text-red-500">*</span>
                    </label>
                    <RichTextEditor editor={contentEditorEdit}>
                      <RichTextEditor.Toolbar sticky stickyOffset={60}>
                        <RichTextEditor.ControlsGroup>
                          <RichTextEditor.Bold />
                          <RichTextEditor.Italic />
                          <RichTextEditor.Underline />
                          <RichTextEditor.Strikethrough />
                          <RichTextEditor.ClearFormatting />
                          <RichTextEditor.Highlight />
                        </RichTextEditor.ControlsGroup>

                        <RichTextEditor.ControlsGroup>
                          <RichTextEditor.H1 />
                          <RichTextEditor.H2 />
                          <RichTextEditor.H3 />
                          <RichTextEditor.H4 />
                        </RichTextEditor.ControlsGroup>

                        <RichTextEditor.ControlsGroup>
                          <RichTextEditor.Blockquote />
                          <RichTextEditor.Hr />
                          <RichTextEditor.BulletList />
                          <RichTextEditor.OrderedList />
                        </RichTextEditor.ControlsGroup>

                        <RichTextEditor.ControlsGroup>
                          <RichTextEditor.Link />
                          <RichTextEditor.Unlink />
                        </RichTextEditor.ControlsGroup>
                      </RichTextEditor.Toolbar>

                      <RichTextEditor.Content />
                    </RichTextEditor>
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
                        <span>Update Blog</span>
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
      {deleteModal.isOpen && deleteModal.blog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <IconAlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Delete Blog</h3>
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
                  Are you sure you want to delete this blog? This action cannot be undone.
                </p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <IconArticle className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {deleteModal.blog.title || 'Untitled'}
                      </div>
                       <div className="text-sm text-gray-500">{deleteModal.blog.category?.name || deleteModal.blog.category || 'No category'}</div>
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
                  onClick={handleDeleteBlog}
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
                      <span>Delete Blog</span>
                    </>
                  )}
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

                <div>
                  <label htmlFor="category-description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    id="category-description"
                    name="description"
                    value={categoryFormData.description}
                    onChange={handleCategoryFormChange}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter category description"
                  />
                </div>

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
            <p className="text-gray-600">Manage blog categories</p>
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
                key={category.id || category._id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start space-x-3 flex-1">
                    {category.imageUrl && (
                      <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3C/svg%3E';
                          }}
                        />
                      </div>
                    )}
                    {!category.imageUrl && (
                      <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <IconTag className="w-8 h-8 text-blue-600" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 mb-1">
                        {category.name || 'Untitled Category'}
                      </div>
                      {category.description && (
                        <div className="text-xs text-gray-500 mb-2 line-clamp-2">
                          {category.description}
                        </div>
                      )}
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
    </div>
  );
};

export default Blogs;
