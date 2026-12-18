import { useCallback, useEffect, useState } from 'react'
import { Theme } from '@astryxdesign/core/theme'
import { ToastViewport, useToast } from '@astryxdesign/core/Toast'
import { VStack } from '@astryxdesign/core/VStack'
import { HStack } from '@astryxdesign/core/HStack'
import { Text } from '@astryxdesign/core/Text'
import { Link } from '@astryxdesign/core/Link'
import { webstoreTheme } from './themes/webstore'
import type { EnquiryIntent, SiteData, ThemePref, WsBootstrap } from './types'
import { HeaderNav } from './components/HeaderNav'
import { HeroSection } from './components/HeroSection'
import { CatalogSection } from './components/CatalogSection'
import { ProductDetailView } from './components/ProductDetailView'
import { Sections } from './components/Sections'
import { EnquiryDialog } from './components/EnquiryDialog'

const SAVED_KEY = 'webstore.saved.v1'
const THEME_KEY = 'webstore.theme.v1'
const THEME_CYCLE: ThemePref[] = ['system', 'light', 'dark']

function readSaved(): Set<string> {
  try {
    const arr = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]')
    return Array.isArray(arr) ? new Set(arr.filter(x => typeof x === 'string')) : new Set()
  } catch {
    return new Set()
  }
}

function slugFromPath(pathname: string): string | null {
  if (pathname.startsWith('/products/')) {
    return decodeURIComponent(pathname.slice('/products/'.length))
  }
  return null
}

function WebStoreShell({
  site,
  initialSlug,
  themeMode,
  onThemeChange
}: {
  site: SiteData
  initialSlug: string | null
  themeMode: ThemePref
  onThemeChange: (mode: ThemePref) => void
}) {
  const showToast = useToast()
  const [activeSlug, setActiveSlug] = useState<string | null>(initialSlug)
  const [savedSlugs, setSavedSlugs] = useState<Set<string>>(() => readSaved())
  const [enquiryIntent, setEnquiryIntent] = useState<EnquiryIntent | null>(null)

  useEffect(() => {
    const scheme = matchMedia('(prefers-color-scheme: dark)')
    const sync = () => {
      const resolved = themeMode === 'system' ? (scheme.matches ? 'dark' : 'light') : themeMode
      document.documentElement.dataset.theme = resolved
    }
    sync()
    scheme.addEventListener('change', sync)
    return () => scheme.removeEventListener('change', sync)
  }, [themeMode])

  useEffect(() => {
    const onPop = () => {
      setActiveSlug(slugFromPath(location.pathname))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const activeProduct = activeSlug
    ? site.products.find(p => p.slug === activeSlug) || null
    : null

  const cycleTheme = () => {
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(themeMode) + 1) % THEME_CYCLE.length]
    onThemeChange(next)
    try { localStorage.setItem(THEME_KEY, next) } catch {}
    showToast({ body: `Theme: ${next}`, type: 'info' })
  }

  const toggleSave = useCallback((slug: string) => {
    setSavedSlugs(prev => {
      const next = new Set(prev)
      if (next.has(slug)) next.delete(slug)
      else next.add(slug)
      try { localStorage.setItem(SAVED_KEY, JSON.stringify([...next])) } catch {}
      return next
    })
  }, [])

  const navigate = useCallback((href: string) => {
    if (href.startsWith('/#')) {
      const hash = href.slice(1)
      if (location.pathname !== '/') {
        history.pushState(null, '', '/')
        setActiveSlug(null)
        requestAnimationFrame(() => {
          document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
        })
      } else {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      }
      return
    }
    if (href === '/' || href.startsWith('/products/')) {
      history.pushState(null, '', href)
      setActiveSlug(slugFromPath(href))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const openContact = useCallback((opts?: EnquiryIntent | string) => {
    if (typeof opts === 'string') setEnquiryIntent({ product: opts })
    else setEnquiryIntent(opts || {})
  }, [])

  return (
    <div className="ws-app">
      <HeaderNav
        selectedProductName={activeProduct?.name}
        themePref={themeMode}
        onCycleTheme={cycleTheme}
        onOpenContact={openContact}
        onNavigate={navigate}
      />

      <main className="ws-container ws-main">
        <VStack gap={8}>
          {activeProduct ? (
            <ProductDetailView
              product={activeProduct}
              onOpenContact={opts => openContact(opts)}
              onNavigate={navigate}
            />
          ) : (
            <>
              <HeroSection
                site={site}
                onOpenContact={name => openContact({ product: name })}
                onNavigate={navigate}
              />
              <CatalogSection
                site={site}
                savedSlugs={savedSlugs}
                onToggleSave={toggleSave}
                onOpenContact={opts => openContact(opts)}
                onNavigate={navigate}
              />
            </>
          )}

          <Sections
            site={site}
            selectedProductName={activeProduct?.name}
            showHomeSections={!activeProduct}
            onOpenContact={opts => openContact(opts)}
          />
        </VStack>
      </main>

      <footer className="ws-container ws-footer">
        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
          <Text type="supporting" size="sm" color="secondary">WebStore</Text>
          <HStack gap={3} wrap="wrap">
            <Link
              href="/#products"
              size="sm"
              onClick={e => { e.preventDefault(); navigate('/#products') }}
            >
              Products
            </Link>
            <Link
              href="/#services"
              size="sm"
              onClick={e => { e.preventDefault(); navigate('/#services') }}
            >
              Services
            </Link>
            {site.products.some(p => p.slug === 'beam') && (
              <Link href="https://beam.andropvs.in/" isExternalLink size="sm">Beam</Link>
            )}
          </HStack>
        </HStack>
      </footer>

      <EnquiryDialog
        isOpen={enquiryIntent !== null}
        intent={enquiryIntent}
        site={site}
        onClose={() => setEnquiryIntent(null)}
      />
    </div>
  )
}

export function App({ bootstrap }: { bootstrap: WsBootstrap }) {
  const [themeMode, setThemeMode] = useState<ThemePref>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) as ThemePref | null
      return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system'
    } catch {
      return 'system'
    }
  })

  return (
    <Theme theme={webstoreTheme} mode={themeMode}>
      <ToastViewport />
      <WebStoreShell
        site={bootstrap.site}
        initialSlug={bootstrap.slug}
        themeMode={themeMode}
        onThemeChange={setThemeMode}
      />
    </Theme>
  )
}
