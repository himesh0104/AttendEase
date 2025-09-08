# AttendEase Mobile App

A React Native mobile application for attendance management, built with Expo and TypeScript. This app provides a complete mobile experience for students, faculty, and administrators to manage attendance efficiently.

## Features

### 🎓 Student Features
- **QR Code Scanning**: Scan QR codes to mark attendance instantly
- **Course Management**: View enrolled courses and attendance records
- **Attendance Tracking**: Monitor attendance statistics and history
- **Announcements**: Receive and view important announcements
- **Leave Requests**: Submit and track leave requests
- **Real-time Updates**: Get instant notifications and updates

### 👨‍🏫 Faculty Features
- **Class Management**: Manage classes and view student lists
- **Attendance Marking**: Mark attendance for students manually
- **Analytics Dashboard**: View attendance analytics and trends
- **Announcement Creation**: Create and send announcements
- **Leave Request Management**: Approve or reject student leave requests
- **Performance Monitoring**: Track class performance metrics

### 👨‍💼 Admin Features
- **User Management**: Add, edit, and manage users (students, faculty, admins)
- **Department Management**: Manage departments and organizational structure
- **Class Management**: Create and manage classes and course assignments
- **System Analytics**: Comprehensive system-wide analytics and reports
- **Settings Management**: Configure system settings and security
- **Data Oversight**: Monitor and manage all system data

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: Expo Router
- **UI Components**: Custom components with React Native
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Storage**: AsyncStorage
- **Icons**: Expo Vector Icons
- **Styling**: React Native StyleSheet with custom theme

## Project Structure

```
attendease-mobile/
├── app/                          # Expo Router pages
│   ├── (tabs)/                   # Tab navigation screens
│   │   ├── student.tsx          # Student dashboard
│   │   ├── faculty.tsx          # Faculty dashboard
│   │   ├── admin.tsx            # Admin dashboard
│   │   └── _layout.tsx          # Tab layout
│   ├── login.tsx                # Login page
│   ├── signup.tsx               # Signup page
│   ├── qr-scanner.tsx           # QR scanner page
│   ├── _layout.tsx              # Root layout
│   └── index.tsx                # Entry point
├── components/                   # Reusable components
│   └── ui/                      # UI components
│       ├── Button.tsx           # Custom button component
│       ├── Card.tsx             # Card component
│       └── Input.tsx            # Input component
├── contexts/                     # React Context providers
│   ├── AuthContext.tsx          # Authentication context
│   ├── StudentContext.tsx       # Student data context
│   └── FacultyContext.tsx       # Faculty data context
├── services/                     # API services
│   └── api.ts                   # API client and services
├── constants/                    # App constants
│   └── Colors.ts                # Color theme configuration
└── package.json                  # Dependencies and scripts
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd attendease-mobile
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your device

### Environment Setup

The app is configured to connect to the AttendEase backend API. Update the API base URL in `services/api.ts`:

```typescript
const API_BASE_URL = 'http://your-backend-url:3001/api';
```

## Usage

### Authentication

1. **Login**: Users can log in with their email and password
2. **Role Selection**: Choose between Student, Faculty, or Admin roles
3. **Signup**: New users can create accounts with role-specific information

### Student Workflow

1. **Dashboard**: View attendance statistics and today's classes
2. **QR Scanning**: Tap "Start Scanning" to scan QR codes for attendance
3. **Courses**: View enrolled courses and attendance records
4. **Leave Requests**: Submit leave requests for approval

### Faculty Workflow

1. **Dashboard**: View class overview and quick actions
2. **Classes**: Manage classes and view student lists
3. **Attendance**: Mark attendance and view attendance records
4. **Analytics**: Monitor attendance trends and performance

### Admin Workflow

1. **Dashboard**: System overview and quick actions
2. **User Management**: Add, edit, and manage users
3. **Departments**: Manage organizational structure
4. **Analytics**: System-wide reports and insights

## Features in Detail

### QR Code Scanning
- Camera-based QR code scanning for attendance
- Real-time attendance marking
- Success/error feedback
- Scan history tracking

### Responsive Design
- Optimized for both iOS and Android
- Adaptive layouts for different screen sizes
- Consistent theming across platforms

### Offline Support
- Basic offline functionality with cached data
- Sync when connection is restored
- Error handling for network issues

### Security
- JWT token-based authentication
- Secure storage of sensitive data
- Role-based access control
- Input validation and sanitization

## Customization

### Theme Configuration

Update the color scheme in `constants/Colors.ts`:

```typescript
export default {
  primary: {
    main: '#7c3aed', // Purple
    light: '#a855f7',
    dark: '#6d28d9',
  },
  // ... other colors
};
```

### Component Styling

All UI components are customizable through the `style` prop:

```typescript
<Button 
  title="Custom Button"
  style={{ backgroundColor: '#custom-color' }}
/>
```

## API Integration

The app integrates with the AttendEase backend API for:

- User authentication and management
- Course and class data
- Attendance records
- Announcements
- Leave requests
- Analytics and reporting

## Development

### Adding New Features

1. Create new components in `components/`
2. Add new pages in `app/`
3. Update navigation in `app/_layout.tsx`
4. Add API services in `services/api.ts`
5. Update contexts if needed

### Code Style

- Use TypeScript for type safety
- Follow React Native best practices
- Use functional components with hooks
- Implement proper error handling
- Add loading states for async operations

## Deployment

### Building for Production

1. **Configure app.json** with your app details
2. **Build for platforms**:
   ```bash
   # iOS
   expo build:ios
   
   # Android
   expo build:android
   ```

3. **Submit to stores**:
   - App Store (iOS)
   - Google Play Store (Android)

### Environment Variables

Set up environment variables for different environments:

```bash
# Development
EXPO_PUBLIC_API_URL=http://localhost:3001/api

# Production
EXPO_PUBLIC_API_URL=https://your-production-api.com/api
```

## Troubleshooting

### Common Issues

1. **Metro bundler issues**: Clear cache with `expo start -c`
2. **Dependency conflicts**: Delete `node_modules` and reinstall
3. **iOS build issues**: Update Xcode and iOS SDK
4. **Android build issues**: Update Android Studio and SDK

### Debug Mode

Enable debug mode for development:

```bash
expo start --dev-client
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Roadmap

### Upcoming Features
- Push notifications
- Offline mode improvements
- Advanced analytics
- Multi-language support
- Dark mode toggle
- Biometric authentication
- Advanced QR code features
- Real-time chat
- File uploads
- Advanced reporting

---

**AttendEase Mobile** - Streamlining attendance management for modern education.
