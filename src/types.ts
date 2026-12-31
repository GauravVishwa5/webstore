export interface Product {
  slug: string
  name: string
  category: string
  categories: string[]
  description: string
  features: string[]
  platforms: string
  stack: string
  status: string
  price: string
  problem: string
  modules: string
  roles: string
  deployment: string
  customisation: string
  support: string
  images: string[]
  previewLabel: string
  liveUrl?: string
  previewUrl?: string
  videoUrl?: string
  apkUrl?: string
  apkEnabled?: boolean
  downloadUrl?: string
  downloadLabel?: string
  installSteps?: string[]
  faq: [string, string][]
}

export interface SiteData {
  products: Product[]
  categories: string[]
  services: [string, string][]
  contact: {
    email: string
    phone: string
    whatsapp: string
  }
  copy: {
    headline: string
    intro: string
    about: string
    projectIntro: string
  }
  catalogVersion?: number
}

export interface WsBootstrap {
  site: SiteData
  slug: string | null
}

export type ThemePref = 'system' | 'light' | 'dark'

export interface EnquiryIntent {
  product?: string
  type?: string
  project?: boolean
  serviceTitle?: string
}
