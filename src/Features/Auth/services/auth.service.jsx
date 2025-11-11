import axios from "axios";
import { authEndpoints } from "../auth.endpoints";

// Helper function to handle API responses
const handleApiResponse = (response) => {
    return {
        status: true,
        message: '',
        data: response.data,
    };
};

// Helper function to handle API errors
const handleApiError = (error) => {
    if (error.response?.status === 500) {
        return {
            status: false,
            message: 'Something went wrong, Please try again'
        };
    } else {
        return {
            status: false,
            message: error.response?.data?.message || error.message || 'An error occurred'
        };
    }
};

// ==================== AUTHENTICATION SERVICES ====================

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @param {string} authToken - Optional authentication token for admin registration
 * @returns {Promise<Object>} API response
 */
export const registerUser = async (userData, authToken = null) => {
    try {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        // Add authorization header if token is provided
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }
        
        const response = await axios.post(authEndpoints.REGISTER, userData, {
            headers
        });
        
        return {
            status: response.data.status || true,
            message: response.data.message || 'User registered successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Login user
 * @param {Object} credentials - Login credentials (email, password)
 * @returns {Promise<Object>} API response
 */
export const loginUser = async (credentials) => {
    try {
        const response = await axios.post(authEndpoints.LOGIN, credentials, {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        // API returns: { status, message, user: { ...user data, token } }
        return {
            status: response.data.status,
            message: response.data.message || 'Login successful',
            data: {
                user: response.data.user
            }
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Google authentication
 * @param {Object} googleData - Google token data
 * @returns {Promise<Object>} API response
 */
export const googleAuth = async (googleData) => {
    try {
        const response = await axios.post(authEndpoints.GOOGLE_AUTH, googleData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Request password reset
 * @param {Object} emailData - Email for password reset
 * @returns {Promise<Object>} API response
 */
export const forgetPassword = async (emailData) => {
    try {
        const response = await axios.post(authEndpoints.FORGET_PASSWORD, emailData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Change password (authenticated user)
 * @param {Object} passwordData - Password change data
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const changePassword = async (passwordData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CHANGE_PASSWORD, passwordData, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            }
        });
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== PROFILE MANAGEMENT SERVICES ====================

/**
 * Get user profile
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getProfile = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.PROFILE, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update profile (text only)
 * @param {Object} profileData - Profile data
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateProfile = async (profileData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.PROFILE, profileData, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            }
        });
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update profile with image
 * @param {FormData} formData - Form data including image
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateProfileWithImage = async (formData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.PROFILE, formData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== NOTIFICATIONS SERVICES ====================

/**
 * Get notification alerts
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getNotificationAlerts = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.NOTIFICATION_ALERTS, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update notification status
 * @param {Object} statusData - Status data
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateNotificationStatus = async ( statusData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.NOTIFICATION_ALERTS, statusData, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            }
        });
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};


// ==================== FAQ SERVICES ====================

/**
 * Get all FAQs with pagination
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getFAQs = async (page = 1, limit = 10, authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_FAQS(page, limit), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'FAQs retrieved successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Get all FAQs (legacy function for backward compatibility)
 * @returns {Promise<Object>} API response
 */
export const getAllFAQs = async () => {
    try {
        const response = await axios.get(authEndpoints.GET_FAQS(1, 100));
        return handleApiResponse(response);
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Create a new FAQ
 * @param {Object} faqData - FAQ data (question, answer, category, order, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const createFAQ = async (faqData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CREATE_FAQ, faqData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'FAQ created successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update an existing FAQ
 * @param {string} faqId - FAQ ID
 * @param {Object} faqData - Updated FAQ data
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateFAQ = async (faqId, faqData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_FAQ(faqId), faqData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'FAQ updated successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete an FAQ
 * @param {string} faqId - FAQ ID
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteFAQ = async (faqId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_FAQ(faqId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'FAQ deleted successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== BLOG MANAGEMENT SERVICES ====================

/**
 * Get all blogs
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getBlogs = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_BLOGS, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: [blogs], pagination: {...}, message }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Blogs retrieved successfully',
            data: {
                blogs: response.data.data || [],
                pagination: response.data.pagination || {}
            }
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Create a new blog
 * @param {Object} blogData - Blog data (title, content, excerpt, category, author, imageUrl, tags, readTime, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const createBlog = async (blogData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CREATE_BLOG, blogData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Blog created successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update a blog
 * @param {string} blogId - Blog ID to update
 * @param {Object} blogData - Blog data to update
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateBlog = async (blogId, blogData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_BLOG(blogId), blogData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Blog updated successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a blog
 * @param {string} blogId - Blog ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteBlog = async (blogId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_BLOG(blogId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Blog deleted successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== IMAGE MANAGEMENT SERVICES ====================

/**
 * Get all images
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getImages = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_IMAGES, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.status || true,
            message: response.data.message || 'Images retrieved successfully',
            data: response.data.data || response.data.response || []
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Upload a new image
 * @param {File} imageFile - Image file to upload
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const uploadImage = async (imageFile, authToken) => {
    try {
        const formData = new FormData();
        formData.append('image', imageFile);
        
        const response = await axios.post(authEndpoints.UPLOAD_IMAGE, formData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        
        return {
            status: response.data.status || true,
            message: response.data.message || 'Image uploaded successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== FLIGHT DEALS SERVICES ====================

/**
 * Get special deals (flight deals)
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getSpecialDeals = async (page = 1, limit = 10, authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_SPECIAL_DEALS(page, limit), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: [deals], pagination: {...} }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Special deals retrieved successfully',
            data: {
                deals: response.data.data || [],
                pagination: response.data.pagination || {}
            }
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Create a special deal (flight deal)
 * @param {Object} dealData - Deal data (url, title, state, country, amount, category, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const createSpecialDeal = async (dealData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CREATE_SPECIAL_DEAL, dealData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Special deal created successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update a special deal (flight deal)
 * @param {string} dealId - Deal ID to update
 * @param {Object} dealData - Deal data to update
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateSpecialDeal = async (dealId, dealData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_SPECIAL_DEAL(dealId), dealData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Special deal updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a special deal (flight deal)
 * @param {string} dealId - Deal ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteSpecialDeal = async (dealId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_SPECIAL_DEAL(dealId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Special deal deleted successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== BLOG CATEGORIES SERVICES ====================

/**
 * Get all blog categories
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getBlogCategories = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_BLOG_CATEGORIES, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: [categories], message }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Blog categories retrieved successfully',
            data: response.data.data || []
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Create a blog category
 * @param {Object} categoryData - Category data (name, description, imageUrl, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const createBlogCategory = async (categoryData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CREATE_BLOG_CATEGORY, categoryData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Blog category created successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update a blog category
 * @param {string} categoryId - Category ID to update
 * @param {Object} categoryData - Category data to update (name, description, imageUrl, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateBlogCategory = async (categoryId, categoryData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_BLOG_CATEGORY(categoryId), categoryData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Blog category updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a blog category
 * @param {string} categoryId - Category ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteBlogCategory = async (categoryId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_BLOG_CATEGORY(categoryId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Blog category deleted successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== FLIGHT DEALS CATEGORIES SERVICES ====================

/**
 * Get all special deals categories
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getSpecialDealsCategories = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_SPECIAL_DEALS_CATEGORIES, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: [categories] }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Categories retrieved successfully',
            data: response.data.data || []
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Create a special deals category
 * @param {Object} categoryData - Category data (name)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const createSpecialDealsCategory = async (categoryData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CREATE_SPECIAL_DEALS_CATEGORY, categoryData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Category created successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update a special deals category
 * @param {string} categoryId - Category ID to update
 * @param {Object} categoryData - Category data to update (name, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateSpecialDealsCategory = async (categoryId, categoryData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_SPECIAL_DEALS_CATEGORY(categoryId), categoryData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Category updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a special deals category
 * @param {string} categoryId - Category ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteSpecialDealsCategory = async (categoryId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_SPECIAL_DEALS_CATEGORY(categoryId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Category deleted successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== COUNTRY & PLACES SERVICES ====================

/**
 * Get country list
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 * @param {string} authToken - Authentication token
 * @param {string} category - Category to filter by
 * @returns {Promise<Object>} API response
 */
export const getCountryList = async (page = 1, limit = 10, authToken, category = '') => {
    try {
        const response = await axios.get(authEndpoints.GET_COUNTRY_LIST(page, limit, category), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: [countries], pagination: {...} }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Country list retrieved successfully',
            data: {
                countries: response.data.data || [],
                pagination: response.data.pagination || {}
            }
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Create a country/place entry
 * @param {Object} countryData - Country data (url, status, category, title)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const createCountryList = async (countryData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CREATE_COUNTRY_LIST, countryData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Country/place created successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update a country/place entry
 * @param {string} countryId - Country ID to update
 * @param {Object} countryData - Country data to update
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateCountryList = async (countryId, countryData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_COUNTRY_LIST(countryId), countryData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Country/place updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a country/place entry
 * @param {string} countryId - Country ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteCountryList = async (countryId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_COUNTRY_LIST(countryId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Country/place deleted successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== COUNTRY & PLACES CATEGORIES SERVICES ====================

/**
 * Get all country list categories
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getCountryListCategories = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_COUNTRY_LIST_CATEGORIES, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: [categories] }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Categories retrieved successfully',
            data: response.data.data || []
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Create a country list category
 * @param {Object} categoryData - Category data (name, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const createCountryListCategory = async (categoryData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CREATE_COUNTRY_LIST_CATEGORY, categoryData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Category created successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update a country list category
 * @param {string} categoryId - Category ID to update
 * @param {Object} categoryData - Category data to update (name, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateCountryListCategory = async (categoryId, categoryData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_COUNTRY_LIST_CATEGORY(categoryId), categoryData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Category updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a country list category
 * @param {string} categoryId - Category ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteCountryListCategory = async (categoryId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_COUNTRY_LIST_CATEGORY(categoryId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Category deleted successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== SUPPORT FORMS SERVICES ====================

/**
 * Get support forms
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getSupportForms = async (page = 1, limit = 10, authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_SUPPORT_FORMS(page, limit), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: [forms], pagination: {...} }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Support forms retrieved successfully',
            data: {
                forms: response.data.data || [],
                pagination: response.data.pagination || {}
            }
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update a support form
 * @param {string} formId - Form ID to update
 * @param {Object} formData - Form data to update (name, email, phone, subject, message, inquiryType)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateSupportForm = async (formId, formData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_SUPPORT_FORM(formId), formData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Support form updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a support form
 * @param {string} formId - Form ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteSupportForm = async (formId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_SUPPORT_FORM(formId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Support form deleted successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== CONTACT INFO SERVICES ====================

/**
 * Get contact info
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getContactInfo = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_CONTACT_INFO, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: {...} }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Contact info retrieved successfully',
            data: response.data.data || {}
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update contact info
 * @param {Object} contactData - Contact data (address, phone, email, whatsapp, workingHours, socialMedia, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateContactInfo = async (contactData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_CONTACT_INFO, contactData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Contact info updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== TERMS AND CONDITIONS SERVICES ====================

/**
 * Get terms and conditions
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getTermsAndConditions = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_TERMS_AND_CONDITIONS, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Terms and conditions retrieved successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update terms and conditions
 * @param {Object} termsData - Terms and conditions data (title, content)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateTermsAndConditions = async (termsData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_TERMS_AND_CONDITIONS, termsData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Terms and conditions updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== PRIVACY POLICY SERVICES ====================

/**
 * Get privacy policy
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getPrivacyPolicy = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_PRIVACY_POLICY, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Privacy policy retrieved successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update privacy policy
 * @param {Object} privacyData - Privacy policy data (title, content)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updatePrivacyPolicy = async (privacyData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_PRIVACY_POLICY, privacyData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Privacy policy updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== INQUIRY TYPES SERVICES ====================

/**
 * Get all inquiry types
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getInquiryTypes = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_INQUIRY_TYPES, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, data: [inquiryTypes], message }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Inquiry types retrieved successfully',
            data: response.data.data || []
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Create an inquiry type
 * @param {Object} inquiryTypeData - Inquiry type data (name, description, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const createInquiryType = async (inquiryTypeData, authToken) => {
    try {
        const response = await axios.post(authEndpoints.CREATE_INQUIRY_TYPE, inquiryTypeData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Inquiry type created successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update an inquiry type
 * @param {string} inquiryTypeId - Inquiry type ID to update
 * @param {Object} inquiryTypeData - Inquiry type data to update (name, description, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateInquiryType = async (inquiryTypeId, inquiryTypeData, authToken) => {
    try {
        const response = await axios.put(authEndpoints.UPDATE_INQUIRY_TYPE(inquiryTypeId), inquiryTypeData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Inquiry type updated successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete an inquiry type
 * @param {string} inquiryTypeId - Inquiry type ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteInquiryType = async (inquiryTypeId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_INQUIRY_TYPE(inquiryTypeId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.success || true,
            message: response.data.message || 'Inquiry type deleted successfully',
            data: response.data.data || response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== USER MANAGEMENT SERVICES ====================

/**
 * Get all admin users
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getAdminUsers = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_ADMIN_USERS, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { status, message, response: [users] }
        return {
            status: response.data.status,
            message: response.data.message || 'Admin users fetched successfully',
            data: {
                response: response.data.response || []
            }
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Get all client users
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const getClientUsers = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_CLIENT_USERS, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { status, message, response: [users] }
        return {
            status: response.data.status,
            message: response.data.message || 'Client users fetched successfully',
            data: {
                response: response.data.response || []
            }
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Update a user
 * @param {string} userId - User ID to update
 * @param {Object} userData - User data to update (email, password, firstname, lastname, image, otp, role, googleId, notifications, status)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const updateUser = async (userId, userData, authToken) => {
    try {
        const response = await axios.patch(authEndpoints.UPDATE_USER(userId), userData, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.status || true,
            message: response.data.message || 'User updated successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a user
 * @param {string} userId - User ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteUser = async (userId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_USER(userId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.status || true,
            message: response.data.message || 'User deleted successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Delete a user image
 * @param {string} imageId - Image ID to delete
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response
 */
export const deleteUserImage = async (imageId, authToken) => {
    try {
        const response = await axios.delete(authEndpoints.DELETE_USER_IMAGE(imageId), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });
        
        return {
            status: response.data.status || true,
            message: response.data.message || 'Image deleted successfully',
            data: response.data
        };
    } catch (error) {
        return handleApiError(error);
    }
};

// ==================== FLIGHT BOOKINGS / CHECKOUT SERVICES ====================

/**
 * Get all flight bookings/checkouts (Admin)
 * @param {string} authToken - Authentication token
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 * @param {string} status - Filter by booking status (optional)
 * @param {string} paymentStatus - Filter by payment status (optional)
 * @param {string} startDate - Filter start date (optional, format: YYYY-MM-DD)
 * @param {string} endDate - Filter end date (optional, format: YYYY-MM-DD)
 * @returns {Promise<Object>} API response
 */
export const getAllCheckouts = async (authToken, page = 1, limit = 10, status = '', paymentStatus = '', startDate = '', endDate = '') => {
    try {
        const response = await axios.get(authEndpoints.GET_ALL_CHECKOUTS(page, limit, status, paymentStatus, startDate, endDate), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, message, data: [checkouts], pagination: {...} }
        return {
            status: response.data.success || true,
            message: response.data.message || 'All checkouts retrieved successfully',
            data: response.data.data || [],
            pagination: response.data.pagination || {}
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Get checkout analytics (Admin)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response with analytics data
 */
export const getCheckoutAnalytics = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_CHECKOUT_ANALYTICS, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, message, data: { totalBookings, paidBookings, pendingBookings, revenue: { total, byCurrency, currency } } }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Checkout analytics retrieved successfully',
            data: response.data.data || {}
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Get dashboard overview analytics (Admin)
 * @param {string} authToken - Authentication token
 * @returns {Promise<Object>} API response with dashboard overview data
 */
export const getDashboardOverview = async (authToken) => {
    try {
        const response = await axios.get(authEndpoints.GET_DASHBOARD_OVERVIEW, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, message, data: { totalPaidBookings, totalUsers, revenue: { total, byCurrency, currency }, adminAccounts } }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Dashboard overview analytics retrieved successfully',
            data: response.data.data || {}
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Get user signups graph data (Admin)
 * @param {string} authToken - Authentication token
 * @param {string} startDate - Start date (optional, format: YYYY-MM-DD)
 * @param {string} endDate - End date (optional, format: YYYY-MM-DD)
 * @returns {Promise<Object>} API response with user signups graph data
 */
export const getUserSignupsGraph = async (authToken, startDate = '', endDate = '') => {
    try {
        const response = await axios.get(authEndpoints.GET_USER_SIGNUPS_GRAPH(startDate, endDate), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, message, data: [{ count, year, month, monthLabel }] }
        return {
            status: response.data.success || true,
            message: response.data.message || 'User signups graph data retrieved successfully',
            data: response.data.data || []
        };
    } catch (error) {
        return handleApiError(error);
    }
};

/**
 * Get checkout bookings graph data (Admin)
 * @param {string} authToken - Authentication token
 * @param {string} startDate - Start date (optional, format: YYYY-MM-DD)
 * @param {string} endDate - End date (optional, format: YYYY-MM-DD)
 * @returns {Promise<Object>} API response with checkout bookings graph data
 */
export const getCheckoutBookingsGraph = async (authToken, startDate = '', endDate = '') => {
    try {
        const response = await axios.get(authEndpoints.GET_CHECKOUT_BOOKINGS_GRAPH(startDate, endDate), {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Accept': 'application/json'
            }
        });
        
        // API returns: { success, message, data: [{ monthLabel, year, month, paid, pending, failed }] }
        return {
            status: response.data.success || true,
            message: response.data.message || 'Checkout bookings graph data retrieved successfully',
            data: response.data.data || []
        };
    } catch (error) {
        return handleApiError(error);
    }
};