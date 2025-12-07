# Textbook PWA

A full-stack Progressive Web Application (PWA) project for learning and understanding PWA concepts, built with modern web technologies.

## 🚀 Project Overview

This project demonstrates the implementation of Progressive Web App features, including offline functionality, push notifications, installability, and responsive design. It consists of both frontend and backend components to provide a complete learning experience.

## 📋 Features

- **Progressive Enhancement**: Works for every user, regardless of browser choice
- **Responsive Design**: Fits any form factor (desktop, mobile, tablet)
- **Offline Support**: Works offline using Service Workers and caching strategies
- **App-like Experience**: Feels like a native app with smooth interactions
- **Installable**: Can be installed on the user's home screen
- **Push Notifications**: Supports push notifications (if backend configured)
- **Fast Performance**: Loads quickly and responds instantly to user interactions

## 🛠️ Technologies Used

### Frontend

- HTML5, CSS3, JavaScript
- Service Workers
- Cache API
- Web App Manifest
- Fetch API

### Backend

- Node.js / Express (or your backend framework)
- RESTful API
- Database (specify your database)

## 📁 Project Structure

```
textbook-web-pwa/
├── frontend/           # Frontend PWA application
│   ├── css/           # Stylesheets
│   ├── js/            # JavaScript files
│   ├── images/        # Images and icons
│   ├── manifest.json  # Web App Manifest
│   ├── sw.js          # Service Worker
│   └── index.html     # Main HTML file
└── backend/           # Backend API
    ├── routes/        # API routes
    ├── controllers/   # Business logic
    ├── models/        # Data models
    └── server.js      # Server entry point
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Modern web browser (Chrome, Firefox, Safari, or Edge)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd learning-pwa
```

2. Install backend dependencies:

```bash
cd backend
npm install
```

3. Install frontend dependencies (if applicable):

```bash
cd ../frontend
npm install
```

### Running the Application

1. Start the backend server:

```bash
cd backend
npm start
```

2. Serve the frontend (using a local server):

```bash
cd frontend
# Using Python
python -m http.server 8080
# OR using Node.js http-server
npx http-server -p 8080
```

3. Open your browser and navigate to:

```
http://localhost:8080
```

## 📱 Testing PWA Features

### Install the PWA

1. Open the app in a supported browser
2. Look for the install prompt or use the browser menu
3. Click "Install" to add the app to your home screen

### Test Offline Mode

1. Open Developer Tools (F12)
2. Go to the Network tab
3. Enable "Offline" mode
4. Reload the page - it should still work!

### Audit with Lighthouse

1. Open Chrome DevTools (F12)
2. Go to the "Lighthouse" tab
3. Select "Progressive Web App" category
4. Click "Generate report"

## 🔧 Configuration

### Manifest File

Edit `frontend/manifest.json` to customize:

- App name and short name
- Theme colors
- Icons
- Start URL
- Display mode

### Service Worker

Edit `frontend/sw.js` to modify:

- Caching strategies
- Cache names
- URLs to cache
- Fetch handlers

## 📚 Learning Resources

- [MDN PWA Guide](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Google PWA Documentation](https://web.dev/progressive-web-apps/)
- [Service Workers Specification](https://w3c.github.io/ServiceWorker/)

## 🤝 Contributing

This is a learning project. Feel free to:

- Fork the repository
- Create feature branches
- Submit pull requests
- Open issues for questions or suggestions

## 📄 License

This project is open source and available for learning purposes.

## 👨‍💻 Author

Your Name

## 🙏 Acknowledgments

- PWA community
- Web development resources and tutorials
- Open source contributors

---

**Note**: This is a learning project designed to understand PWA concepts and best practices.
