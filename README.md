# MovieCenter

A modern movie discovery and collection web application built with Vue 3, TypeScript, and Firebase. Browse movies by genres, search for favorites, manage your personal collection, and watch trailers - all in a sleek, responsive interface.

## Features

- **Movie Discovery**: Browse trending and popular movies with beautiful swiper carousels
- **Genre Filtering**: Explore movies by specific genres
- **Search Functionality**: Find movies quickly with the integrated search
- **Personal Collections**: Save and manage your favorite movies
- **User Authentication**: Secure login and registration with Firebase
- **Responsive Design**: Optimized for desktop and mobile devices
- **Movie Details**: View detailed information and watch trailers

## Tech Stack

- **Frontend**: Vue 3, TypeScript, Vite
- **Styling**: Tailwind CSS, SASS
- **State Management**: Pinia
- **Authentication & Database**: Firebase
- **API**: The Movie Database (TMDb)
- **UI Components**: Swiper, PrimeIcons
- **Build Tools**: Vite, ESLint, Prettier

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd MovieCenter
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
Create a `.env` file in the root directory with your Firebase and TMDb API keys:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_TMDB_API_KEY=your_tmdb_api_key
```

4. Start the development server
```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Lint and Format

```bash
npm run lint
npm run format
```

## Project Structure

```
src/
├── api/           # API services (Firebase, TMDb)
├── components/    # Vue components
│   ├── common/    # Reusable components
│   └── layout/    # Layout-specific components
├── stores/        # Pinia stores
├── views/         # Page components
├── types/         # TypeScript type definitions
└── assets/        # Static assets
```

## Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).
