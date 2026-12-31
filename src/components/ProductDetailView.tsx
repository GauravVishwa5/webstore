import { useState } from 'react'
import { VStack } from '@astryxdesign/core/VStack'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { TabList, Tab } from '@astryxdesign/core/TabList'
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible'
import { Link } from '@astryxdesign/core/Link'
import { Icon } from '@astryxdesign/core/Icon'
import { ArrowLeft, ExternalLink, MessageSquare, Download } from 'lucide-react'
import type { Product } from '../types'
import { EstateShowcase } from './HeroSection'

interface ProductDetailViewProps {
  product: Product
  onOpenContact: (opts: { product: string; type?: string }) => void
  onNavigate: (href: string) => void
}

export function ProductDetailView({ product, onOpenContact, onNavigate }: ProductDetailViewProps) {
  const [imgIndex, setImgIndex] = useState('0')
  const activeIdx = Number(imgIndex) || 0
  const activeSrc = product.images[activeIdx] || product.images[0]

  const specs: [string, string][] = [
    ['Modules', product.modules],
    ['User roles', product.roles],
    ['Supported devices', product.platforms],
    ['Technology stack', product.stack],
    ['Deployment', product.deployment],
    ['Customisation', product.customisation],
    ['Pricing & licensing', product.price],
    ['Support & maintenance', product.support]
  ].filter((pair): pair is [string, string] => !!pair[1])

  const externalLinks = [
    { href: product.slug === 'beam' ? undefined : product.liveUrl, label: 'View Live Demo · sample data' },
    { href: product.previewUrl, label: 'Try preview · sample data' },
    { href: product.videoUrl, label: 'Recorded walkthrough' },
    { href: product.apkEnabled ? product.apkUrl : undefined, label: 'Download demo APK' }
  ].filter((x): x is { href: string; label: string } => !!x.href)

  return (
    <VStack gap={6}>
      <HStack>
        <Link
          href="/#products"
          size="sm"
          onClick={e => {
            e.preventDefault()
            onNavigate('/#products')
          }}
        >
          <HStack gap={1} vAlign="center">
            <Icon icon={ArrowLeft} size="sm" />
            <span>All Products</span>
          </HStack>
        </Link>
      </HStack>

      <section className="ws-detail-grid" aria-label={product.name}>
        <VStack gap={4}>
          <HStack gap={2} wrap="wrap" vAlign="center">
            <Badge label={product.category} variant="purple" />
            <Badge label={product.status} variant="neutral" />
          </HStack>

          <VStack gap={2}>
            <Heading level={1} type="display-2">{product.name}</Heading>
            <Text size="lg" color="secondary">{product.description}</Text>
          </VStack>

          <HStack gap={2} wrap="wrap">
            {product.slug === 'beam' && product.liveUrl ? (
              <Button
                label="Open Beam"
                variant="primary"
                size="lg"
                endContent={<Icon icon={ExternalLink} />}
                href={product.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            ) : product.downloadUrl ? (
              <Button
                label={`${product.downloadLabel || 'Download Extension'} (.zip)`}
                variant="primary"
                size="lg"
                icon={<Icon icon={Download} />}
                href={product.downloadUrl}
                download
              />
            ) : (
              <Button
                label="Request a Demo"
                variant="primary"
                size="lg"
                onClick={() => onOpenContact({ product: product.name, type: 'Request a demo' })}
              />
            )}
            <Button
              label="Contact Developer"
              variant="secondary"
              size="lg"
              icon={<Icon icon={MessageSquare} />}
              onClick={() => onOpenContact({ product: product.name })}
            />
          </HStack>

          <Text type="supporting" size="sm" color="secondary">
            Request a personal walkthrough and suggest a time in your message.
          </Text>

          {product.slug === 'beam' && product.liveUrl && (
            <HStack gap={3} wrap="wrap" vAlign="center">
              <Button
                label="Request a Demo"
                variant="ghost"
                size="sm"
                onClick={() => onOpenContact({ product: product.name, type: 'Request a demo' })}
              />
              <Link href="https://beam.andropvs.in/features.html" isExternalLink size="sm">Features</Link>
              <Link href="https://beam.andropvs.in/faq.html" isExternalLink size="sm">FAQ</Link>
              <Link href="https://beam.andropvs.in/privacy.html" isExternalLink size="sm">Privacy</Link>
            </HStack>
          )}

          {externalLinks.length > 0 && (
            <HStack gap={2} wrap="wrap">
              {externalLinks.map(item => (
                <Button
                  key={item.label}
                  label={item.label}
                  variant="secondary"
                  size="sm"
                  endContent={<Icon icon={ExternalLink} size="sm" />}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              ))}
            </HStack>
          )}
        </VStack>

        <Card padding={4}>
          <VStack gap={3}>
            <div className="ws-media-box">
              <img
                src={activeSrc}
                alt={`${product.name} preview ${activeIdx + 1}`}
                width={800}
                height={480}
              />
            </div>
            <Text type="supporting" size="sm" color="secondary">
              {product.previewLabel}
            </Text>
            {product.images.length > 1 && (
              <TabList value={imgIndex} onChange={setImgIndex} size="sm">
                {product.images.map((_, idx) => (
                  <Tab key={String(idx)} value={String(idx)} label={`View ${idx + 1}`} />
                ))}
              </TabList>
            )}
          </VStack>
        </Card>
      </section>

      {product.slug === 'e-state' && <EstateShowcase estate={product} />}

      {product.installSteps && product.installSteps.length > 0 && (
        <Card padding={4}>
          <VStack gap={2}>
            <Heading level={2}>Install in Chrome (Load unpacked)</Heading>
            <ol className="ws-overview-list">
              {product.installSteps.map(step => (
                <li key={step}><Text size="sm" color="secondary">{step}</Text></li>
              ))}
            </ol>
          </VStack>
        </Card>
      )}

      <section className="ws-detail-grid" aria-label="Product overview and technical specifications">
        <VStack gap={4}>
          <VStack gap={2}>
            <Heading level={2}>What it solves</Heading>
            <Text size="base" color="secondary">{product.problem}</Text>
          </VStack>

          <VStack gap={2}>
            <Heading level={2}>Key features</Heading>
            <ul className="ws-overview-list">
              {product.features.map(f => (
                <li key={f}><Text size="base" color="secondary">{f}</Text></li>
              ))}
            </ul>
          </VStack>
        </VStack>

        <Card padding={4}>
          <Collapsible trigger={<Heading level={3}>Technical details, pricing &amp; support</Heading>} defaultIsOpen>
            <dl className="ws-detail-specs">
              {specs.map(([k, v]) => (
                <div key={k} className="ws-spec-pair">
                  <dt><Text weight="semibold" size="sm">{k}</Text></dt>
                  <dd><Text size="sm" color="secondary">{v}</Text></dd>
                </div>
              ))}
            </dl>
          </Collapsible>
        </Card>
      </section>

      {product.faq.length > 0 && (
        <section aria-labelledby="detail-faq-heading">
          <VStack gap={3}>
            <Heading level={2} id="detail-faq-heading">Frequently asked questions</Heading>
            <CollapsibleGroup type="multiple" hasDividers>
              {product.faq.map(([q, a], idx) => (
                <Collapsible key={q} value={String(idx)} trigger={<Text weight="semibold">{q}</Text>} defaultIsOpen={idx === 0}>
                  <Text color="secondary">{a}</Text>
                </Collapsible>
              ))}
            </CollapsibleGroup>
          </VStack>
        </section>
      )}
    </VStack>
  )
}
