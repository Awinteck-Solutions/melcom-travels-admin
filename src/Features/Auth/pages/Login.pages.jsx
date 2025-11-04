import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import { useGlobalContext } from '../../../context';
import Container from '../../../components/Container';
import Header from '../../../components/Header';
import ForgotPassword from '../components/ForgotPassword';
import { loginUser, googleAuth } from '../services/auth.service';

const LoginPage = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [showForgotPassword, setShowForgotPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useGlobalContext();

    const validationSchema = Yup.object().shape({
        email: Yup.string()
            .email('Invalid email format')
            .required('Email is required'),
        password: Yup.string()
            .min(6, 'Password must be at least 6 characters')
            .required('Password is required')
    });

    // Helper function to map role to permissions
    const getPermissionsFromRole = (role) => {
        const roleUpper = role?.toUpperCase();
        
        switch (roleUpper) {
            case 'ADMIN':
                return [
                    'view_flights',
                    'manage_bookings',
                    'view_hotels',
                    'view_rides',
                    'manage_users',
                    'view_users',
                    'manage_content',
                    'view_messages',
                    'manage_support',
                    'view_reports',
                    'manage_settings',
                    'admin'
                ];
            case 'MANAGER':
                return [
                    'view_flights',
                    'manage_bookings',
                    'view_hotels',
                    'view_rides',
                    'view_users',
                    'view_messages',
                    'view_reports'
                ];
            case 'STAFF':
            default:
                return [
                    'view_flights',
                    'view_hotels',
                    'view_rides',
                    'view_messages'
                ];
        }
    };

    const handleSubmit = async (values) => {
        try {
            setIsLoading(true);
            setError('');

            // Call the login API
            const response = await loginUser({
                email: values.email,
                password: values.password
            });

            if (response.status) {
                // Extract user data and token from response
                const apiUser = response.data.user;
                const token = apiUser.token; // Token is inside user object
                
                // Map API user structure to app user structure
                const userData = {
                    id: apiUser._id || apiUser.id,
                    _id: apiUser._id,
                    email: apiUser.email,
                    name: `${apiUser.firstname || ''} ${apiUser.lastname || ''}`.trim() || apiUser.email,
                    firstname: apiUser.firstname,
                    lastname: apiUser.lastname,
                    role: apiUser.role,
                    image: apiUser.image,
                    status: apiUser.status,
                    notifications: apiUser.notifications,
                    // Map permissions based on role
                    permissions: getPermissionsFromRole(apiUser.role)
                };
                
                // Update global context with user data (handles storage automatically)
                login(userData, token);

                // Navigate to dashboard or home
                navigate('/');
            } else {
                setError(response.message || 'Login failed. Please try again.');
            }
        } catch (error) {
            console.error('Login error:', error);
                setError('An unexpected error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const formik = useFormik({
        initialValues: {
            email: '',
            password: ''
        },
        validationSchema,
        onSubmit: handleSubmit
    });



    const handleForgotPassword = () => {
        setShowForgotPassword(true);
    };

    return (
        <Container>
            {/* Header */}
            <Header />
            <div className='relative'>
                <div className="absolute md:-top-20 -top-12 left-0 w-full h-full">
                    <img src="/contact-dots.svg" alt="stars" className="md:w-[400px] w-4/5 m-auto object-cover" />
                </div>
            </div>

            <div className="md:min-h-screen bg-white flex items-center justify-center">
                <div className="w-full max-w-md">
                    {/* Login Card */}
                    <div className="md:px-8 px-4 mb-10">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold text-gray-800 mb-2">Login</h1>
                            <p className="text-gray-600 text-sm">
                                Manage your bookings with ease and enjoy members-only benefits.
                            </p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 relative z-10">
                                {error}
                            </div>
                        )}

                        {/* Login Form */}
                        <form onSubmit={formik.handleSubmit} className="space-y-6 relative z-10 ">
                            {/* Email Field */}
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formik.values.email}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    placeholder="Example@email.com"
                                    className="w-full px-4 py-3 bg-gray-200 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#364A9C] focus:border-transparent outline-none transition-all text-gray-800 placeholder-gray-500"
                                />
                                {formik.touched.email && formik.errors.email && (
                                    <p className="mt-1 text-sm text-red-600">{formik.errors.email}</p>
                                )}
                            </div>

                            {/* Password Field */}
                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        id="password"
                                        name="password"
                                        value={formik.values.password}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        placeholder="Enter your password"
                                        className="w-full px-4 py-3 bg-gray-200 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#364A9C] focus:border-transparent outline-none transition-all text-gray-800 placeholder-gray-500 pr-12"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                                    >
                                        {showPassword ? (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {formik.touched.password && formik.errors.password && (
                                    <p className="mt-1 text-sm text-red-600">{formik.errors.password}</p>
                                )}
                            </div>

                            {/* Remember Me & Forgot Password */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="rememberMe"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="h-4 w-4 text-[#364A9C] focus:ring-[#364A9C] border-gray-300 rounded"
                                    />
                                    <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
                                        Remember me
                                    </label>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleForgotPassword}
                                    className="text-sm text-gray-600 hover:text-[#364A9C] transition-colors"
                                >
                                    Forgot Password
                                </button>
                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-[#364A9C] text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors focus:ring-2 focus:ring-[#364A9C] focus:ring-offset-2 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Logging in...' : 'Login with email'}
                            </button>
                        </form>

                        {/* Sign Up Link */}
                        <div className="text-center mt-6">
                            <p className="text-sm text-gray-600">
                                Don't have an account?{' '}
                                <button
                                    type="button"
                                    onClick={() => navigate('/signup')}
                                    className="text-[#364A9C] hover:text-blue-700 font-medium transition-colors"
                                >
                                    Sign up
                                </button>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Forgot Password Modal */}
            <ForgotPassword
                isOpen={showForgotPassword}
                onClose={() => setShowForgotPassword(false)}
            />
        </Container>
    );
};

export default LoginPage;
