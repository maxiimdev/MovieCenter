export interface Movie {
  id: number
  poster_path: string | null
  backdrop_path?: string | null
  title: string
  original_title?: string
  overview: string
  release_date: string
  vote_average: number
  popularity: number
  vote_count?: number
  original_language: string
  adult?: boolean
  genre_ids: number[]
  createdAt: Date
  isAdd?: boolean
}

export interface MovieGenres {
  id: string
  name: string
  movies: Movie[]
}