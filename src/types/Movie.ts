export interface Movie {
  id: number
  poster_path: string | null
  title: string
  overview: string
  release_date: string
  vote_average: number
  popularity: number
  original_language: string
  genre_ids: number[]
  createdAt: Date
  isAdd?: boolean
  
}

