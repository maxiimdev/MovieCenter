import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, type User } from 'firebase/auth'
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore'
import type { Movie } from '@/types/Movie'




// Инициализируем Firebase один раз
const firebaseConfig = {
  // Конфигурация из твоего проекта
  apiKey: 'AIzaSyBIdMId5sDn6H-hTukD-97Jt8gso--362Y',
  authDomain: 'moviecenter-ba886.firebaseapp.com',
  projectId: 'moviecenter-ba886',
  storageBucket: 'moviecenter-ba886.firebasestorage.app',
  messagingSenderId: '980997587311',
  appId: '1:980997587311:web:46594c5377581c538ea89a',
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
const auth = getAuth(app)

// Аутентификация
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback)
}

// Упрощенные функции работы с Firebase
export async function addMovieToCollection(movie: Movie) {
  const user = auth.currentUser
  if (!user) return

  const movieRef = doc(db, 'users', user.uid, 'movies', movie.id.toString())
  const userMovie: Movie = {
    ...movie,
    createdAt: new Date(),
    isAdd: true,
  }

  await setDoc(movieRef, userMovie)
  
}

export async function getMoviesFromCollection(): Promise<Movie[]> {
  const user = auth.currentUser
  if (!user) return []

  const moviesRef = collection(db, 'users', user.uid, 'movies')
  const q = query(moviesRef, orderBy('createdAt', 'desc'))
  const querySnapshot = await getDocs(q)

  const movies: Movie[] = []
  querySnapshot.forEach((doc) => {
    const movieData = doc.data() as Movie
    movies.push(movieData)
  })

  return movies
}

export async function deleteMovieFromCollection(movie: Movie) {
  const user = auth.currentUser
  if (!user) return

  const movieRef = doc(db, 'users', user.uid, 'movies', movie.id.toString())
  await deleteDoc(movieRef)
}

export async function getMoviesByGenre(genreId: number): Promise<Movie[]> {
  const user = auth.currentUser
  if (!user) return []

  const moviesRef = collection(db, 'users', user.uid, 'movies')
  const q = query(moviesRef, orderBy('createdAt', 'desc'))
  const querySnapshot = await getDocs(q)

  const movies: Movie[] = []
  querySnapshot.forEach((doc) => {
    const movieData = doc.data() as Movie
    if (movieData.genre_ids && movieData.genre_ids.includes(genreId)) {
      movies.push(movieData)
    }
  })

  return movies
}
