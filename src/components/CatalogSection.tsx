import { useMemo, useState } from 'react'
import { VStack } from '@astryxdesign/core/VStack'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { Badge } from '@astryxdesign/core/Badge'
import { TextInput } from '@astryxdesign/core/TextInput'
import { Selector } from '@astryxdesign/core/Selector'
import { ToggleButton } from '@astryxdesign/core/ToggleButton'
import { TabList, Tab } from '@astryxdesign/core/TabList'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { Bookmark, Search, Layers } from 'lucide-react'
import type { SiteData } from '../types'
import { ProductCard } from './ProductCard'
import { CompareDialog } from './CompareDialog'

interface CatalogSectionProps {
  site: SiteData
  savedSlugs: Set<string>
  onToggleSave: (slug: string) => void
  onOpenContact: (opts?: { product?: string; project?: boolean }) => void
  onNavigate: (href: string) => void
}

export function CatalogSection({
  site,
  savedSlugs,
  onToggleSave,
  onOpenContact,
  onNavigate
}: CatalogSectionProps) {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState(site.categories[0] || 'All Products')
  const [sortOrder, setSortOrder] = useState<'Featured' | 'Name A–Z' | 'Name Z–A'>('Featured')
  const [onlySaved, setOnlySaved] = useState(false)
  const [compareSlugs, setCompareSlugs] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = site.products.filter(p => {
      if (onlySaved && !savedSlugs.has(p.slug)) return false
      if (activeCategory !== 'All Products' && !p.categories.includes(activeCategory)) return false
      if (q) {
        const hay = [
          p.name,
          p.category,
          p.description,
          p.platforms,
          p.stack,
          ...p.categories,
          ...p.features
        ].join(' ').toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    if (sortOrder === 'Name A–Z') return [...base].sort((a, b) => a.name.localeCompare(b.name))
    if (sortOrder === 'Name Z–A') return [...base].sort((a, b) => b.name.localeCompare(a.name))
    return base
  }, [site.products, query, activeCategory, sortOrder, onlySaved, savedSlugs])

  const comparedProducts = useMemo(
    () => compareSlugs.map(s => site.products.find(p => p.slug === s)).filter((x): x is NonNullable<typeof x> => !!x),
    [compareSlugs, site.products]
  )

  const handleToggleCompare = (slug: string, checked: boolean) => {
    setCompareSlugs(prev => {
      if (checked) return prev.includes(slug) || prev.length >= 2 ? prev : [...prev, slug]
      return prev.filter(s => s !== slug)
    })
  }

  const resetFilters = () => {
    setOnlySaved(false)
    setQuery('')
    setActiveCategory(site.categories[0] || 'All Products')
    setSortOrder('Featured')
  }

  // Promote Beam & Velocity as a balanced 2-column flagship tier when viewing the unfiltered default 8-item catalog (leaving 6 cards in a symmetrical 3x2 grid below).
  const hasFlagshipPair =
    !onlySaved &&
    !query.trim() &&
    activeCategory === 'All Products' &&
    sortOrder === 'Featured' &&
    filtered.length === 8 &&
    filtered[0]?.slug === 'beam' &&
    filtered[1]?.slug === 'velocity'

  const flagshipProducts = hasFlagshipPair ? filtered.slice(0, 2) : []
  const gridProducts = hasFlagshipPair ? filtered.slice(2) : filtered

  return (
    <section id="products" aria-labelledby="products-heading">
      <VStack gap={4}>
        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
          <HStack gap={2} vAlign="center">
            <Heading level={2} id="products-heading">Product library</Heading>
            <Badge label={String(filtered.length)} variant="purple" />
          </HStack>

          <ToggleButton
            label={`Saved (${savedSlugs.size})`}
            icon={<Icon icon={Bookmark} size="sm" />}
            isPressed={onlySaved}
            onPressedChange={setOnlySaved}
          />
        </HStack>

        <div className="ws-toolbar">
          <TextInput
            label="Search products"
            isLabelHidden
            type="search"
            placeholder="Search products, platforms, or stack…"
            startIcon={<Icon icon={Search} size="sm" />}
            value={query}
            onChange={setQuery}
          />
          <Selector
            label="Category"
            isLabelHidden
            value={activeCategory}
            onChange={v => { if (v) setActiveCategory(v) }}
            options={site.categories}
          />
          <Selector
            label="Sort products"
            isLabelHidden
            value={sortOrder}
            onChange={v => { if (v) setSortOrder(v as typeof sortOrder) }}
            options={['Featured', 'Name A–Z', 'Name Z–A']}
          />
        </div>

        <TabList value={activeCategory} onChange={setActiveCategory} size="sm">
          {site.categories.map(cat => (
            <Tab key={cat} value={cat} label={cat} />
          ))}
        </TabList>

        {comparedProducts.length > 0 && (
          <Banner
            status="info"
            title={
              comparedProducts.length === 1
                ? `${comparedProducts[0].name} selected — choose one more product to compare`
                : `Comparing ${comparedProducts[0].name} + ${comparedProducts[1].name}`
            }
            collapsible={false}
            endContent={
              <HStack gap={2}>
                <Button
                  label="Compare"
                  variant="primary"
                  size="sm"
                  isDisabled={comparedProducts.length !== 2}
                  onClick={() => setCompareOpen(true)}
                />
                <Button
                  label="Clear"
                  variant="ghost"
                  size="sm"
                  onClick={() => setCompareSlugs([])}
                />
              </HStack>
            }
          />
        )}

        {filtered.length === 0 ? (
          <EmptyState
            title={onlySaved && savedSlugs.size === 0 ? 'No saved products yet' : 'No matching products'}
            description={
              onlySaved && savedSlugs.size === 0
                ? 'Bookmark any product card to shortlist it here for quick review.'
                : 'Clear active filters or tell us what custom solution you need.'
            }
            icon={<Icon icon={Layers} size="lg" />}
            actions={
              <HStack gap={2} wrap="wrap">
                <Button label="Clear filters" variant="primary" onClick={resetFilters} />
                <Button
                  label="Discuss Your Project"
                  variant="secondary"
                  onClick={() => onOpenContact({ project: true })}
                />
              </HStack>
            }
          />
        ) : (
          <VStack gap={4}>
            {flagshipProducts.length > 0 && (
              <div className="ws-flagship-grid">
                {flagshipProducts.map(product => (
                  <ProductCard
                    key={product.slug}
                    product={product}
                    inlineFeatures
                    isSaved={savedSlugs.has(product.slug)}
                    isCompared={compareSlugs.includes(product.slug)}
                    compareDisabled={compareSlugs.length >= 2 && !compareSlugs.includes(product.slug)}
                    onToggleSave={onToggleSave}
                    onToggleCompare={handleToggleCompare}
                    onOpenContact={name => onOpenContact({ product: name })}
                    onNavigate={onNavigate}
                  />
                ))}
              </div>
            )}

            <div className="ws-product-grid">
              {gridProducts.map(product => (
                <ProductCard
                  key={product.slug}
                  product={product}
                  isSaved={savedSlugs.has(product.slug)}
                  isCompared={compareSlugs.includes(product.slug)}
                  compareDisabled={compareSlugs.length >= 2 && !compareSlugs.includes(product.slug)}
                  onToggleSave={onToggleSave}
                  onToggleCompare={handleToggleCompare}
                  onOpenContact={name => onOpenContact({ product: name })}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </VStack>
        )}
      </VStack>

      <CompareDialog
        isOpen={compareOpen}
        products={comparedProducts}
        onClose={() => setCompareOpen(false)}
        onNavigate={onNavigate}
      />
    </section>
  )
}
