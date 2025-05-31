import axios from 'axios'
import type { Movie } from '@/types/Movie'

const API_KEY = import.meta.env.VITE_TMDB_API_KEY
const BASE_URL = 'https://api.themoviedb.org/3'

const tmdb = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
    language: 'ru-RU',
  },
})

export const moviedbService = {
  // Получить популярные фильмы
  async getPopularMovies(page: number = 1): Promise<Movie[]> {
    const response = await tmdb.get('/movie/popular', { params: { page } })
    return response.data.results
  },

  // Получить фильмы по жанру
  async getMoviesByGenre(genreId: number): Promise<Movie[]> {
    const response = await tmdb.get('/discover/movie', {
      params: {
        with_genres: genreId,
       
      },
    })
    return response.data.results
  },

  // Поиск фильмов
  async searchMovies(query: string, page: number = 1): Promise<Movie[]> {
    if (!query || query.length < 3) return []
    const response = await tmdb.get('/search/movie', { params: { query, page } })
    return response.data.results
  },

  // Получить детали фильма
  async getMovieDetails(movieId: string): Promise<Movie> {
    const response = await tmdb.get(`/movie/${movieId}`, {
      params: { append_to_response: 'credits,images,videos' },
    })
    return response.data
  },

  // Трейлер фильма
  async getMovieTrailer(movieId: string): Promise<string | null> {
    try {
      // Делаем запрос напрямую через axios без предустановленных параметров языка
      const response = await axios.get(`${BASE_URL}/movie/${movieId}/videos`, {
        params: {
          api_key: API_KEY
        }
      })
      
      console.log('Ответ API для фильма', movieId, ':', response.data)
      
      // Проверяем, есть ли результаты
      const videos = response.data.results
      if (!videos || videos.length === 0) {
        console.log('Нет видео для фильма:', movieId)
        return null
      }

      // Логируем все видео для отладки
      console.log('Все видео для фильма:', movieId, videos)

      // Ищем трейлеры, тизеры или клипы на YouTube в порядке приоритета
      const priorities = ['Trailer', 'Teaser', 'Clip']
      
      for (const type of priorities) {
        const video = videos.find((v: any) => 
          v.site === 'YouTube' && v.type === type
        )
        if (video && video.key) {
          const youtubeUrl = `https://www.youtube.com/watch?v=${video.key}`
          console.log(`Найден ${type} для фильма:`, youtubeUrl)
          return youtubeUrl
        }
      }

      // Если ничего не найдено по приоритетам, берем первое YouTube видео
      const firstYouTubeVideo = videos.find((v: any) => v.site === 'YouTube')
      if (firstYouTubeVideo && firstYouTubeVideo.key) {
        const youtubeUrl = `https://www.youtube.com/watch?v=${firstYouTubeVideo.key}`
        console.log('Найдено первое YouTube видео:', youtubeUrl)
        return youtubeUrl
      }

      return null
    } catch (error) {
      console.error('Ошибка при получении видео:', error)
      return null
    }
  }

}
