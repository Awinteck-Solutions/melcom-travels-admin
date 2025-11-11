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
    GET_FAQS: (page = 1, limit = 10) => `${BASEURL}/faqs/admin?page=${page}&limit=${limit}`,
    CREATE_FAQ: `${BASEURL}/faqs`,
    UPDATE_FAQ: (faqId) => `${BASEURL}/faqs/${faqId}`,
    DELETE_FAQ: (faqId) => `${BASEURL}/faqs/${faqId}`,
    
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
    GET_COUNTRY_LIST: (page = 1, limit = 10, category = '') => `${BASEURL}/country-list?page=${page}&limit=${limit}&category=${category}`,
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
    
    // Inquiry Types Endpoints
    GET_INQUIRY_TYPES: `${BASEURL}/inquiry-types/admin`,
    CREATE_INQUIRY_TYPE: `${BASEURL}/inquiry-types`,
    UPDATE_INQUIRY_TYPE: (inquiryTypeId) => `${BASEURL}/inquiry-types/${inquiryTypeId}`,
    DELETE_INQUIRY_TYPE: (inquiryTypeId) => `${BASEURL}/inquiry-types/${inquiryTypeId}`,
    
    // Terms and Conditions Endpoints
    GET_TERMS_AND_CONDITIONS: `${BASEURL}/terms-and-conditions`,
    UPDATE_TERMS_AND_CONDITIONS: `${BASEURL}/terms-and-conditions`,
    
    // Privacy Policy Endpoints
    GET_PRIVACY_POLICY: `${BASEURL}/privacy-policy`,
    UPDATE_PRIVACY_POLICY: `${BASEURL}/privacy-policy`,
    
    // Flight Bookings / Checkout Endpoints
    GET_ALL_CHECKOUTS: (page = 1, limit = 10, status = '', paymentStatus = '', startDate = '', endDate = '') => {
        let url = `${BASEURL}/api/checkout/admin/all?page=${page}&limit=${limit}`;
        if (status) url += `&status=${status}`;
        if (paymentStatus) url += `&paymentStatus=${paymentStatus}`;
        if (startDate) url += `&startDate=${startDate}`;
        if (endDate) url += `&endDate=${endDate}`;
        return url;
    },
    GET_CHECKOUT_ANALYTICS: `${BASEURL}/api/checkout/admin/analytics`,
    GET_DASHBOARD_OVERVIEW: `${BASEURL}/dashboard-overview`,
    GET_USER_SIGNUPS_GRAPH: (startDate = '', endDate = '') => {
        let url = `${BASEURL}/graph/user-signups`;
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (params.toString()) url += `?${params.toString()}`;
        return url;
    },
    GET_CHECKOUT_BOOKINGS_GRAPH: (startDate = '', endDate = '') => {
        let url = `${BASEURL}/graph/checkout-bookings`;
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        if (params.toString()) url += `?${params.toString()}`;
        return url;
    },
    
}