import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';

// Helper function to get stored user data
const getStoredUserData = () => {
  // Check if localStorage is available (client-side)
  if (typeof window === 'undefined' || !window.localStorage) {
    return {
      user: null,
      token: null,
      isAuthenticated: false
    };
  }

  try {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('authToken') || localStorage.getItem('token');
    console.log('storedToken', storedToken)
    if (storedUser && storedToken) {
      return {
        user: JSON.parse(storedUser),
        token: storedToken,
        isAuthenticated: true
      };
    }
  } catch (error) {
    console.error('Error parsing stored user data:', error);
  }
  
  return {
    user: null,
    token: null,
    isAuthenticated: false
  };
};

// Get initial state from localStorage if available
const getInitialState = () => {
  // Check if localStorage is available (client-side)
  if (typeof window === 'undefined' || !window.localStorage) {
    return {
      // Authentication
      isAuthenticated: false,
      user: null,
      token: null,
      
      // Shopping Cart
      cart: [],
      cartTotal: 0,
      
      // UI State
      loading: true,
      error: null,
      
      // App Settings
      theme: 'light',
      language: 'en',
      
      // Sidebar State
      sidebarCollapsed: false,
      
      // Notifications
      notifications: []
    };
  }

  try {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('authToken') || localStorage.getItem('token');
    const savedTheme = localStorage.getItem('theme') || 'light';
    const savedLanguage = localStorage.getItem('language') || 'en';
    const savedSidebarState = localStorage.getItem('sidebarCollapsed');
    
    let user = null;
    let isAuthenticated = false;
    
    if (storedUser && storedToken) {
      try {
        user = JSON.parse(storedUser);
        isAuthenticated = true;
      } catch (error) {
        console.error('Error parsing stored user data:', error);
      }
    }

    let sidebarCollapsed = false;
    if (savedSidebarState !== null) {
      try {
        sidebarCollapsed = JSON.parse(savedSidebarState);
      } catch (error) {
        console.error('Error parsing saved sidebar state:', error);
      }
    }

    return {
      // Authentication
      isAuthenticated,
      user,
      token: storedToken || null,
      
      // Shopping Cart
      cart: [],
      cartTotal: 0,
      
      // UI State
      loading: false, // Set to false since we've loaded from localStorage
      error: null,
      
      // App Settings
      theme: savedTheme,
      language: savedLanguage,
      
      // Sidebar State
      sidebarCollapsed,
      
      // Notifications
      notifications: []
    };
  } catch (error) {
    console.error('Error loading initial state from localStorage:', error);
    return {
      // Authentication
      isAuthenticated: false,
      user: null,
      token: null,
      
      // Shopping Cart
      cart: [],
      cartTotal: 0,
      
      // UI State
      loading: true,
      error: null,
      
      // App Settings
      theme: 'light',
      language: 'en',
      
      // Sidebar State
      sidebarCollapsed: false,
      
      // Notifications
      notifications: []
    };
  }
};

// Initial state
const initialState = getInitialState();

// Action types
export const ACTIONS = {
  // Authentication
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  UPDATE_USER: 'UPDATE_USER',
  INIT_COMPLETE: 'INIT_COMPLETE',
  
  // Cart
  ADD_TO_CART: 'ADD_TO_CART',
  REMOVE_FROM_CART: 'REMOVE_FROM_CART',
  UPDATE_CART_ITEM: 'UPDATE_CART_ITEM',
  CLEAR_CART: 'CLEAR_CART',
  
  // UI
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  
  // App Settings
  SET_THEME: 'SET_THEME',
  SET_LANGUAGE: 'SET_LANGUAGE',
  
  // Sidebar
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  SET_SIDEBAR_COLLAPSED: 'SET_SIDEBAR_COLLAPSED',
  
  // Notifications
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION'
};

// Reducer function
const globalReducer = (state, action) => {
  switch (action.type) {
    // Authentication
    case ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null
      };
      
    case ACTIONS.LOGOUT:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null,
        cart: [],
        cartTotal: 0
      };
      
    case ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };
      
    case ACTIONS.INIT_COMPLETE:
      return {
        ...state,
        loading: false
      };
      
    // Cart
    case ACTIONS.ADD_TO_CART:
      const existingItem = state.cart.find(item => item.id === action.payload.id);
      let newCart;
      
      if (existingItem) {
        newCart = state.cart.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: item.quantity + (action.payload.quantity || 1) }
            : item
        );
      } else {
        newCart = [...state.cart, { ...action.payload, quantity: action.payload.quantity || 1 }];
      }
      
      const newCartTotal = newCart.reduce((total, item) => total + (item.price * item.quantity), 0);
      
      return {
        ...state,
        cart: newCart,
        cartTotal: newCartTotal
      };
      
    case ACTIONS.REMOVE_FROM_CART:
      const filteredCart = state.cart.filter(item => item.id !== action.payload);
      const filteredCartTotal = filteredCart.reduce((total, item) => total + (item.price * item.quantity), 0);
      
      return {
        ...state,
        cart: filteredCart,
        cartTotal: filteredCartTotal
      };
      
    case ACTIONS.UPDATE_CART_ITEM:
      const updatedCart = state.cart.map(item =>
        item.id === action.payload.id
          ? { ...item, ...action.payload.updates }
          : item
      );
      const updatedCartTotal = updatedCart.reduce((total, item) => total + (item.price * item.quantity), 0);
      
      return {
        ...state,
        cart: updatedCart,
        cartTotal: updatedCartTotal
      };
      
    case ACTIONS.CLEAR_CART:
      return {
        ...state,
        cart: [],
        cartTotal: 0
      };
      
    // UI
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
      
    case ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload
      };
      
    case ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
      
    // App Settings
    case ACTIONS.SET_THEME:
      return {
        ...state,
        theme: action.payload
      };
      
    case ACTIONS.SET_LANGUAGE:
      return {
        ...state,
        language: action.payload
      };
      
    // Sidebar
    case ACTIONS.TOGGLE_SIDEBAR:
      return {
        ...state,
        sidebarCollapsed: !state.sidebarCollapsed
      };
      
    case ACTIONS.SET_SIDEBAR_COLLAPSED:
      return {
        ...state,
        sidebarCollapsed: action.payload
      };
      
    // Notifications
    case ACTIONS.ADD_NOTIFICATION:
      return {
        ...state,
        notifications: [...state.notifications, { ...action.payload, id: Date.now() }]
      };
      
    case ACTIONS.REMOVE_NOTIFICATION:
      return {
        ...state,
        notifications: state.notifications.filter(notification => notification.id !== action.payload)
      };
      
    default:
      return state;
  }
};

// Create context
const GlobalContext = createContext();

// Custom hook to use the context
export const useGlobalContext = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error('useGlobalContext must be used within a GlobalProvider');
  }
  return context;
};

// Provider component
export const GlobalProvider = ({ children }) => {
  const [state, dispatch] = useReducer(globalReducer, initialState);
  const isInitialized = useRef(false);

  // Persist user data and token to localStorage when they change
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (state.token && state.user) {
        localStorage.setItem('authToken', state.token);
        localStorage.setItem('user', JSON.stringify(state.user));
        console.log('User data stored:', state.user);
      } else {
        localStorage.removeItem('authToken');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        console.log('User data cleared');
      }
    }
  }, [state.token, state.user]);

  // Persist theme to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('theme', state.theme);
      document.documentElement.setAttribute('data-theme', state.theme);
    }
  }, [state.theme]);

  // Persist language to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('language', state.language);
    }
  }, [state.language]);

  // Persist sidebar state to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('sidebarCollapsed', JSON.stringify(state.sidebarCollapsed));
    }
  }, [state.sidebarCollapsed]);

  // Verify and restore authentication state on mount (only once)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage && !isInitialized.current) {
      // Verify stored data is still valid and restore if needed
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('authToken') || localStorage.getItem('token');
      
      // If we have stored data but state is not authenticated, restore it
      if (storedUser && storedToken && !state.isAuthenticated) {
        try {
          const userData = JSON.parse(storedUser);
          dispatch({
            type: ACTIONS.LOGIN_SUCCESS,
            payload: { user: userData, token: storedToken }
          });
          console.log('User data restored from localStorage:', userData);
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          // Clear invalid data
          localStorage.removeItem('user');
          localStorage.removeItem('authToken');
          localStorage.removeItem('token');
        }
      }
      
      // Apply theme to document
      if (state.theme) {
        document.documentElement.setAttribute('data-theme', state.theme);
      }
      
      isInitialized.current = true;
      if (state.loading) {
        dispatch({ type: ACTIONS.INIT_COMPLETE });
      }
    }
  }, []); // Empty dependency array - runs only once

  // Helper functions
  const login = (userData, token) => {
    dispatch({
      type: ACTIONS.LOGIN_SUCCESS,
      payload: { user: userData, token }
    });
  };

  const updateUser = (userUpdates) => {
    dispatch({
      type: ACTIONS.UPDATE_USER,
      payload: userUpdates
    });
  };

  const logout = () => {
    // Clear localStorage explicitly
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    dispatch({ type: ACTIONS.LOGOUT });
  };

  const addToCart = (item) => {
    dispatch({ type: ACTIONS.ADD_TO_CART, payload: item });
  };

  const removeFromCart = (itemId) => {
    dispatch({ type: ACTIONS.REMOVE_FROM_CART, payload: itemId });
  };

  const updateCartItem = (itemId, updates) => {
    dispatch({ type: ACTIONS.UPDATE_CART_ITEM, payload: { id: itemId, updates } });
  };

  const clearCart = () => {
    dispatch({ type: ACTIONS.CLEAR_CART });
  };

  const setLoading = (loading) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: loading });
  };

  const setError = (error) => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: error });
  };

  const clearError = () => {
    dispatch({ type: ACTIONS.CLEAR_ERROR });
  };

  const setTheme = (theme) => {
    dispatch({ type: ACTIONS.SET_THEME, payload: theme });
  };

  const setLanguage = (language) => {
    dispatch({ type: ACTIONS.SET_LANGUAGE, payload: language });
  };

  const addNotification = (notification) => {
    dispatch({ type: ACTIONS.ADD_NOTIFICATION, payload: notification });
  };

  const removeNotification = (notificationId) => {
    dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: notificationId });
  };

  // Sidebar functions
  const toggleSidebar = () => {
    dispatch({ type: ACTIONS.TOGGLE_SIDEBAR });
  };

  const setSidebarCollapsed = (collapsed) => {
    dispatch({ type: ACTIONS.SET_SIDEBAR_COLLAPSED, payload: collapsed });
  };

  const value = {
    ...state,
    login,
    logout,
    updateUser,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
    setLoading,
    setError,
    clearError,
    setTheme,
    setLanguage,
    addNotification,
    removeNotification,
    toggleSidebar,
    setSidebarCollapsed
  };

  return (
    <GlobalContext.Provider value={value}>
      {children}
    </GlobalContext.Provider>
  );
};
