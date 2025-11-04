import { BASEURL } from "../../constants/api.constant"

export const authEndpoints = {
    // Authentication Endpoints
    REGISTER: `${BASEURL}/auth/register`,
    LOGIN: `${BASEURL}/auth/login`,
    GOOGLE_AUTH: `${BASEURL}/auth/google`,
    FORGET_PASSWORD: `${BASEURL}/auth/forget-password`,
    CHANGE_PASSWORD: `${BASEURL}/auth/change-password`,
    
    // Profile Management Endpoints
    PROFILE: `${BASEURL}/auth/profile`,
    // Notifications Endpoints
    NOTIFICATION_ALERTS: `${BASEURL}/auth/notification-alerts`,
    NOTIFICATION_ALERT_BY_ID: (id) => `${BASEURL}/auth/notification-alerts/${id}`,

    // FAQs Endpoints
    GET_ALL_FAQS: `${BASEURL}/faqs`,
    
    // Blog Management Endpoints
    GET_BLOGS: `${BASEURL}/blogs-admin`,
    CREATE_BLOG: `${BASEURL}/blogs`,
    UPDATE_BLOG: (blogId) => `${BASEURL}/blogs/${blogId}`,
    DELETE_BLOG: (blogId) => `${BASEURL}/blogs/${blogId}`,
    
    // Blog Categories Endpoints
    GET_BLOG_CATEGORIES: `${BASEURL}/blogs-categories`,
    CREATE_BLOG_CATEGORY: `${BASEURL}/blogs-categories`,
    UPDATE_BLOG_CATEGORY: (categoryId) => `${BASEURL}/blogs-categories/${categoryId}`,
    DELETE_BLOG_CATEGORY: (categoryId) => `${BASEURL}/blogs-categories/${categoryId}`,
    
    // User Management Endpoints
    GET_ADMIN_USERS: `${BASEURL}/users/admins`,
    GET_CLIENT_USERS: `${BASEURL}/users/clients`,
    UPDATE_USER: (userId) => `${BASEURL}/users/${userId}`,
    DELETE_USER: (userId) => `${BASEURL}/users/${userId}`,
    DELETE_USER_IMAGE: (imageId) => `${BASEURL}/images/${imageId}`,
    
    // Image Management Endpoints
    GET_IMAGES: `${BASEURL}/images`,
    UPLOAD_IMAGE: `${BASEURL}/upload-image`,
    
    // Flight Deals Endpoints
    GET_SPECIAL_DEALS: (page = 1, limit = 10) => `${BASEURL}/special-deals?page=${page}&limit=${limit}`,
    CREATE_SPECIAL_DEAL: `${BASEURL}/special-deals`,
    UPDATE_SPECIAL_DEAL: (dealId) => `${BASEURL}/special-deals/${dealId}`,
    DELETE_SPECIAL_DEAL: (dealId) => `${BASEURL}/special-deals/${dealId}`,
    
    // Flight Deals Categories Endpoints
    GET_SPECIAL_DEALS_CATEGORIES: `${BASEURL}/special-deals-categories`,
    CREATE_SPECIAL_DEALS_CATEGORY: `${BASEURL}/special-deals-categories`,
    UPDATE_SPECIAL_DEALS_CATEGORY: (categoryId) => `${BASEURL}/special-deals-categories/${categoryId}`,
    DELETE_SPECIAL_DEALS_CATEGORY: (categoryId) => `${BASEURL}/special-deals-categories/${categoryId}`,
    
    // Country & Places Endpoints
    GET_COUNTRY_LIST: (page = 1, limit = 10) => `${BASEURL}/country-list?page=${page}&limit=${limit}`,
    CREATE_COUNTRY_LIST: `${BASEURL}/country-list`,
    UPDATE_COUNTRY_LIST: (countryId) => `${BASEURL}/country-list/${countryId}`,
    DELETE_COUNTRY_LIST: (countryId) => `${BASEURL}/country-list/${countryId}`,
    
    // Country & Places Categories Endpoints
    GET_COUNTRY_LIST_CATEGORIES: `${BASEURL}/country-list-categories`,
    CREATE_COUNTRY_LIST_CATEGORY: `${BASEURL}/country-list-categories`,
    UPDATE_COUNTRY_LIST_CATEGORY: (categoryId) => `${BASEURL}/country-list-categories/${categoryId}`,
    DELETE_COUNTRY_LIST_CATEGORY: (categoryId) => `${BASEURL}/country-list-categories/${categoryId}`,
    
    // Support Forms Endpoints
    GET_SUPPORT_FORMS: (page = 1, limit = 10) => `${BASEURL}/support-forms?page=${page}&limit=${limit}`,
    UPDATE_SUPPORT_FORM: (formId) => `${BASEURL}/support-forms/${formId}`,
    DELETE_SUPPORT_FORM: (formId) => `${BASEURL}/support-forms/${formId}`,
    
    // Contact Info Endpoints
    GET_CONTACT_INFO: `${BASEURL}/contact-info`,
    UPDATE_CONTACT_INFO: `${BASEURL}/contact-info`,
    
    
}