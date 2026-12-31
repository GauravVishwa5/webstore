import { Card } from '@astryxdesign/core/Card'
import { VStack } from '@astryxdesign/core/VStack'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { IconButton } from '@astryxdesign/core/IconButton'
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { Link } from '@astryxdesign/core/Link'
import { Icon } from '@astryxdesign/core/Icon'
import { Bookmark, ExternalLink, ArrowRight, Download } from 'lucide-react'
import type { Product } from '../types'

interface ProductCardProps {
  product: Product
  featured?: boolean
  inlineFeatures?: boolean
  isSaved: boolean
  isCompared: boolean
  compareDisabled: boolean
  onToggleSave: (slug: string) => void
  onToggleCompare: (slug: string, checked: boolean) => void
  onOpenContact: (productName: string) => void
  onNavigate: (href: string) => void
}

export function ProductCard({
  product,
  featured = false,
  inlineFeatures = false,
  isSaved,
  isCompared,
  compareDisabled,
  onToggleSave,
  onToggleCompare,
  onOpenContact,
  onNavigate
}: ProductCardProps) {
  const detailHref = `/products/${encodeURIComponent(product.slug)}`

  const mediaBlock = (
    <div className="ws-card-media-wrap">
      <div className="ws-save-overlay">
        <IconButton
          label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          tooltip={isSaved ? 'Remove from saved' : 'Save product'}
          variant={isSaved ? 'primary' : 'ghost'}
          size="sm"
          icon={<Icon icon={Bookmark} size="sm" />}
          onClick={() => onToggleSave(product.slug)}
        />
      </div>
      <a
        href={detailHref}
        className="ws-media-link"
        onClick={e => {
          e.preventDefault()
          onNavigate(detailHref)
        }}
      >
        <div className="ws-media-box">
          <img
            loading="lazy"
            width={800}
            height={480}
            src={product.images[0]}
            alt={`${product.name} — ${product.previewLabel}`}
          />
        </div>
      </a>
    </div>
  )

  const infoBlock = (
    <VStack gap={3} className="ws-card-body">
      <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
        <Badge label={product.category} variant={featured || inlineFeatures ? 'purple' : 'neutral'} />
        <CheckboxInput
          label="Compare"
          size="sm"
          value={isCompared}
          isDisabled={compareDisabled}
          onChange={checked => onToggleCompare(product.slug, checked)}
        />
      </HStack>

      <VStack gap={1}>
        <Heading level={3}>{product.name}</Heading>
        <Text size="sm" color="secondary">{product.description}</Text>
      </VStack>

      {featured || inlineFeatures ? (
        <VStack gap={2}>
          <ul className="ws-overview-list">
            {product.features.slice(0, 3).map(f => (
              <li key={f}><Text size="sm" color="secondary">{f}</Text></li>
            ))}
          </ul>
          <Text type="supporting" size="xsm" color="secondary">
            {product.platforms} · {product.stack} ({product.status})
          </Text>
        </VStack>
      ) : (
        <Collapsible trigger={<Text size="sm" weight="medium">Overview &amp; stack</Text>} defaultIsOpen={false}>
          <VStack gap={2}>
            <ul className="ws-overview-list">
              {product.features.slice(0, 3).map(f => (
                <li key={f}><Text size="sm" color="secondary">{f}</Text></li>
              ))}
            </ul>
            <Text type="supporting" size="xsm" color="secondary">
              {product.platforms} · {product.stack} ({product.status})
            </Text>
            <Button
              label="Contact Developer"
              variant="secondary"
              size="sm"
              onClick={() => onOpenContact(product.name)}
            />
          </VStack>
        </Collapsible>
      )}

      <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2} className="ws-card-footer-meta">
        <Text weight="semibold" size="sm">{product.price}</Text>
        {product.previewUrl && (
          <Link href={product.previewUrl} isExternalLink size="sm">
            Try preview
          </Link>
        )}
      </HStack>

      <HStack gap={2} wrap="wrap">
        <Button
          label="View details"
          variant="secondary"
          size="md"
          endContent={<Icon icon={ArrowRight} size="sm" />}
          href={detailHref}
          onClick={e => {
            e.preventDefault()
            onNavigate(detailHref)
          }}
        />
        {product.downloadUrl && (
          <Button
            label={product.downloadLabel || 'Download Extension'}
            variant="primary"
            size="md"
            icon={<Icon icon={Download} size="sm" />}
            href={product.downloadUrl}
            download
          />
        )}
        {product.liveUrl && (
          <Button
            label="Open app"
            variant="primary"
            size="md"
            endContent={<Icon icon={ExternalLink} size="sm" />}
            href={product.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
          />
        )}
      </HStack>
    </VStack>
  )

  return (
    <Card padding={4}>
      {featured ? (
        <div className="ws-featured-grid">
          {mediaBlock}
          {infoBlock}
        </div>
      ) : (
        <VStack gap={3} className="ws-card-body">
          {mediaBlock}
          {infoBlock}
        </VStack>
      )}
    </Card>
  )
}
