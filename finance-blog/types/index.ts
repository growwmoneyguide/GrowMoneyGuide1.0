export interface Post {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  cover_image: string | null
  category: string
  tags: string[]
  published: boolean
  views: number
  created_at: string
  updated_at: string
}

export interface Subscriber {
  id: string
  email: string
  name: string | null
  subscribed_at: string
  active: boolean
}

export interface Contact {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  created_at: string
  read: boolean
}

export type Category =
  | 'Stock Market'
  | 'Personal Finance'
  | 'Crypto'
  | 'Investing'
  | 'Economy'
  | 'Real Estate'
  | 'Taxation'
  | 'General'
