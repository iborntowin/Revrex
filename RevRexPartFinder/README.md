# RevRex Part Finder

A comprehensive React Native Expo application for the automotive parts marketplace in Tunisia, built with TypeScript and Supabase.

## Features

### 🚀 Core Functionality
- **User Authentication**: Email/password registration with role-based access (Customer, Partner, Admin)
- **Role-Based Navigation**: Different interfaces and features for each user type
- **Real-time Data**: Live updates using Supabase real-time subscriptions
- **Cross-Platform**: Works on both iOS and Android devices

### 👥 User Roles

#### Customer (Default)
- Browse and search parts catalog
- View detailed part information and photos
- Add parts to shopping cart
- Place orders and track them
- Leave reviews and ratings
- Manage personal profile

#### Partner (Seller)
- Add cars to the platform via VIN decoding
- Capture and upload car photos (8 required types)
- Mark available parts with pricing and condition details
- Manage their own parts inventory
- View and manage their own orders
- Access dismantling session tracking

#### Admin
- Manage all users (customers, partners, admins)
- Verify partner accounts
- Moderate content and reviews
- Access all parts and orders
- View system analytics and reports

### 🛠️ Technical Features
- **Supabase Integration**: Complete backend with PostgreSQL database
- **React Navigation**: Bottom tab navigation and stack navigation
- **TypeScript**: Full type safety throughout the application
- **Expo**: Easy development and deployment
- **Responsive Design**: Mobile-first design with proper layouts

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for iOS development) or Android Emulator (for Android development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd RevRexPartFinder
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on a device/emulator**
   - For iOS: `npm run ios`
   - For Android: `npm run android`
   - For Web: `npm run web`

### Environment Variables

The application is pre-configured with the following Supabase credentials:

- **URL**: `https://nwatwxrwggveyzfrqfxq.supabase.co`
- **Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im53YXR3eHJ3Z2d2ZXl6ZnJxZnhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4NDc2OTgsImV4cCI6MjA3NTQyMzY5OH0.5_ZYbzrzwDcM0odtfANNgzXTPtaOy-ZtFZ6UjNt4Sj8`

## Project Structure

```
RevRexPartFinder/
├── src/
│   ├── components/          # Reusable UI components
│   ├── context/            # React context providers
│   ├── navigation/         # Navigation setup
│   ├── screens/            # Screen components
│   ├── services/           # API and service functions
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   └── hooks/              # Custom React hooks
├── assets/                 # Images, fonts, and other assets
├── App.tsx                 # Main app component
├── app.json                # Expo app configuration
└── package.json            # Project dependencies and scripts
```

## Key Screens

### Authentication
- **LoginScreen**: User login with email/password
- **RegisterScreen**: New user registration with role selection
- **ForgotPasswordScreen**: Password reset functionality

### Customer Features
- **HomeScreen**: Welcome screen with featured parts and categories
- **PartsScreen**: Browse and search parts with filters
- **CartScreen**: Shopping cart management
- **OrdersScreen**: View order history and status
- **ProfileScreen**: User profile management

### Partner Features
- **PartnerDashboardScreen**: Partner overview with statistics
- **AddCarScreen**: Add new cars for dismantling
- **InventoryScreen**: Manage parts inventory
- **OrdersScreen**: View and manage customer orders

### Admin Features
- **AdminDashboardScreen**: System overview and statistics
- **UsersScreen**: Manage all platform users
- **OrdersScreen**: View all orders
- **ProfileScreen**: Admin profile management

## Database Schema

The application uses a comprehensive PostgreSQL database schema with the following key tables:

- **profiles**: User profile information
- **scrapyard_partners**: Partner business information
- **manufacturers**: Car manufacturers
- **part_categories**: Part categories and subcategories
- **car_models**: Car models with manufacturer relationships
- **cars**: Vehicle information with VIN data
- **car_photos**: Car photo management
- **parts**: Parts inventory with pricing and condition
- **part_photos**: Part photo management
- **orders**: Order management
- **order_items**: Order line items
- **reviews**: Customer reviews and ratings
- **cart_items**: Shopping cart items

## Development

### Adding New Features

1. **Create Types**: Define TypeScript interfaces in `src/types/`
2. **Add Services**: Create API functions in `src/services/`
3. **Build Screens**: Create screen components in `src/screens/`
4. **Update Navigation**: Add routes in `src/navigation/`
5. **Style Components**: Apply consistent styling

### Testing

The application is designed to work with the provided Supabase instance. To test:

1. Create test accounts with different roles
2. Test authentication flows
3. Verify role-based access control
4. Test data operations (CRUD)
5. Check real-time updates

## Deployment

### Expo Build

1. **Build for iOS**
   ```bash
   expo build:ios
   ```

2. **Build for Android**
   ```bash
   expo build:android
   ```

### App Store Submission

The application is ready for submission to both App Store and Google Play Store with proper:

- App icons and splash screens
- Bundle identifiers
- Privacy policies
- App descriptions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For support and questions:

- Check the documentation
- Review the database schema
- Test with the provided Supabase instance
- Ensure proper role assignment

## License

This project is licensed under the MIT License.

## Acknowledgments

- Built with [React Native](https://reactnative.dev/)
- Powered by [Expo](https://expo.dev/)
- Backend by [Supabase](https://supabase.com/)
- Navigation by [React Navigation](https://reactnavigation.org/)