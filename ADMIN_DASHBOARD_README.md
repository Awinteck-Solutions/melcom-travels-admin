# MELCOM Travel Admin Dashboard

A comprehensive admin dashboard for MELCOM Travel built with React, featuring authentication, permission-based routing, and a modern UI design.

## Features

### 🎯 Core Functionality
- **Authentication System**: Secure login with role-based permissions
- **Permission-Based Routing**: Access control based on user roles and permissions
- **Responsive Design**: Modern, mobile-friendly interface
- **Dashboard Analytics**: Real-time statistics and charts
- **Multi-Section Management**: Flights, Hotels, Rides, Users, Content, etc.

### 🏗️ Architecture
- **Component-Based**: Modular, reusable components
- **Context Management**: Global state management with React Context
- **Protected Routes**: Authentication and authorization guards
- **Layout System**: Consistent sidebar and header layout

## Demo Accounts

For testing purposes, use these demo accounts:

| Role | Email | Password | Permissions |
|------|-------|----------|-------------|
| Admin | admin@melcom.com | demo123 | Full access to all features |
| Manager | manager@melcom.com | demo123 | Booking management, reports, user viewing |
| Staff | staff@melcom.com | demo123 | Basic booking viewing, message access |

## Project Structure

```
src/
├── components/
│   ├── Layout/           # Layout components (Sidebar, Header, Layout)
│   ├── Dashboard/        # Dashboard-specific components
│   ├── Auth/            # Authentication components
│   └── ...              # Other reusable components
├── pages/               # Page components
├── context/             # Global state management
├── Features/Auth/       # Authentication feature
├── utils/               # Utility functions
└── constants/           # App constants
```

## Key Components

### Layout Components
- **Layout**: Main layout wrapper with sidebar and header
- **Sidebar**: Navigation sidebar with collapsible functionality
- **Header**: Top header with search, notifications, and user profile

### Dashboard Components
- **StatsCard**: Reusable statistics display cards
- **ChartCard**: Chart container with custom SVG charts
- **QuickActions**: Quick action buttons for common tasks
- **RecentActivity**: Activity feed component
- **SystemStatus**: System health monitoring

### Authentication
- **ProtectedRoute**: Route guard for authentication and permissions
- **Demo Login**: Pre-configured demo accounts for testing

## Permission System

The app uses a granular permission system:

### Booking Permissions
- `view_flights`, `view_hotels`, `view_rides`
- `manage_bookings`

### User Management
- `view_users`, `manage_users`
- `admin` (full access)

### Content Management
- `manage_content`
- `view_messages`, `manage_support`

### Analytics & Settings
- `view_reports`
- `manage_settings`

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Access the Application**
   - Open http://localhost:5173
   - Use demo login accounts to test different permission levels

## Technology Stack

- **React 18**: Frontend framework
- **React Router**: Client-side routing
- **Tailwind CSS**: Utility-first CSS framework
- **Tabler Icons**: Icon library
- **Framer Motion**: Animation library
- **Mantine**: UI component library
- **Formik + Yup**: Form handling and validation

## Features Implemented

✅ **Authentication & Authorization**
- Login/logout functionality
- Role-based access control
- Protected routes
- Demo user accounts

✅ **Dashboard**
- Statistics cards with trends
- Interactive charts (line, bar, pie)
- Quick actions panel
- Recent activity feed
- System status monitoring

✅ **Navigation**
- Collapsible sidebar
- Breadcrumb navigation
- Search functionality
- User profile dropdown

✅ **Responsive Design**
- Mobile-friendly layout
- Adaptive sidebar
- Touch-friendly interactions

## Future Enhancements

- [ ] Real-time notifications
- [ ] Advanced filtering and search
- [ ] Data export functionality
- [ ] Theme customization
- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] API integration
- [ ] File upload capabilities

## Development Notes

- All components are designed for reusability
- Permission system is easily extensible
- Layout is fully responsive
- Demo data is included for testing
- Error handling and loading states implemented

## Contributing

1. Follow the existing component structure
2. Use TypeScript for new components (when applicable)
3. Maintain consistent styling with Tailwind CSS
4. Add proper error handling and loading states
5. Test with different permission levels

---

Built with ❤️ for MELCOM Travel
