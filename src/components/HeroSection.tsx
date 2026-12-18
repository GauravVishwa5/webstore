import { useState } from 'react'
import { VStack } from '@astryxdesign/core/VStack'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Badge } from '@astryxdesign/core/Badge'
import { TabList, Tab } from '@astryxdesign/core/TabList'
import { Link } from '@astryxdesign/core/Link'
import { Icon } from '@astryxdesign/core/Icon'
import { ArrowDown, MessageSquare, ExternalLink, MapPin } from 'lucide-react'
import type { Product, SiteData } from '../types'

const BEAM_STEPS = [
  {
    key: '0',
    label: 'Select',
    caption: 'Choose files, folders, photos, links, or text directly on your device.',
    image: '/beam-home.png',
    alt: 'Beam file selection screen'
  },
  {
    key: '1',
    label: 'Share',
    caption: 'Beam creates a private encrypted link and QR code automatically.',
    image: '/beam.svg',
    alt: 'Beam encrypted folder and sharing preview'
  },
  {
    key: '2',
    label: 'Download',
    caption: 'Recipients open the link and click Download with zero cloud storage.',
    image: '/beam-features.png',
    alt: 'Beam live sharing features and status'
  }
]

const VISITS = [
  { id: 'garden', time: '10:30 am', name: 'Garden Heights', info: 'Baner, Pune · 2 BHK', img: '/garden.svg' },
  { id: 'park', time: '2:15 pm', name: 'Park View', info: 'Aundh, Pune · 3 BHK', img: '/park.svg' },
  { id: 'lake', time: '4:30 pm', name: 'Lake Residency', info: 'Kothrud, Pune · 2 BHK', img: '/lake.svg' }
]

export function EstateShowcase({ estate }: { estate: Product }) {
  const [selectedId, setSelectedId] = useState('garden')
  const current = VISITS.find(v => v.id === selectedId) || VISITS[0]

  return (
    <Card padding={4}>
      <VStack gap={3}>
        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
          <HStack gap={2} vAlign="center">
            <Text weight="bold" size="lg">{estate.name}</Text>
            <Badge label="Sample data" variant="purple" />
          </HStack>
          {estate.previewUrl && (
            <Link href={estate.previewUrl} isExternalLink size="sm">
              Try preview
            </Link>
          )}
        </HStack>

        <div className="ws-estate-grid">
          <VStack gap={2}>
            <div className="ws-media-box">
              <img src={current.img} alt={`Illustration of ${current.name} apartments`} />
            </div>
            <VStack gap={0.5}>
              <Text weight="semibold" size="base">{current.name}</Text>
              <HStack gap={1} vAlign="center">
                <Icon icon={MapPin} size="sm" />
                <Text type="supporting" size="sm" color="secondary">{current.info}</Text>
              </HStack>
            </VStack>
          </VStack>

          <VStack gap={2}>
            <Text weight="semibold" size="sm" color="secondary">Today’s site visits</Text>
            <VStack gap={1.5}>
              {VISITS.map(v => (
                <Button
                  key={v.id}
                  label={`${v.time} — ${v.name}`}
                  variant={v.id === current.id ? 'primary' : 'secondary'}
                  size="sm"
                  width="100%"
                  onClick={() => setSelectedId(v.id)}
                />
              ))}
            </VStack>
          </VStack>
        </div>
      </VStack>
    </Card>
  )
}

interface HeroSectionProps {
  site: SiteData
  onOpenContact: (productName?: string) => void
  onNavigate: (href: string) => void
}

export function HeroSection({ site, onOpenContact, onNavigate }: HeroSectionProps) {
  const [stepIdx, setStepIdx] = useState('0')
  const beam = site.products.find(p => p.slug === 'beam' && p.liveUrl)
  const estate = site.products.find(p => p.slug === 'e-state')
  const activeStep = BEAM_STEPS.find(s => s.key === stepIdx) || BEAM_STEPS[0]

  return (
    <section className="ws-hero-grid" aria-label="Introduction">
      <VStack gap={4} className="ws-hero-copy">
        <VStack gap={2}>
          <Heading level={1} type="display-2" textWrap="balance">
            {site.copy.headline}
          </Heading>
          <Text as="p" type="large" color="secondary">
            {site.copy.intro}
          </Text>
        </VStack>

        <HStack gap={2} wrap="wrap" vAlign="center">
          <Button
            label="Browse products"
            variant="primary"
            size="lg"
            icon={<Icon icon={ArrowDown} />}
            href="#products"
          />
          <Button
            label="Contact Developer"
            variant="secondary"
            size="lg"
            icon={<Icon icon={MessageSquare} />}
            onClick={() => onOpenContact()}
          />
        </HStack>
      </VStack>

      {beam ? (
        <Card padding={4}>
          <VStack gap={3}>
            <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
              <a
                className="ws-brand"
                href="/products/beam"
                onClick={e => {
                  e.preventDefault()
                  onNavigate('/products/beam')
                }}
              >
                <img src="/beam-mark.svg" alt="" width={28} height={28} />
                <Text weight="bold" size="lg">Beam</Text>
                <Badge label="Live web app" variant="purple" />
              </a>
              <Button
                label="Open Beam"
                variant="secondary"
                size="sm"
                endContent={<Icon icon={ExternalLink} size="sm" />}
                href={beam.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            </HStack>

            <div className="ws-spotlight-media">
              <img src={activeStep.image} alt={activeStep.alt} />
            </div>

            <TabList value={stepIdx} onChange={setStepIdx} layout="fill" size="sm">
              {BEAM_STEPS.map(s => (
                <Tab key={s.key} value={s.key} label={s.label} />
              ))}
            </TabList>

            <Text type="supporting" size="sm" color="secondary">
              {activeStep.caption}
            </Text>
          </VStack>
        </Card>
      ) : estate ? (
        <EstateShowcase estate={estate} />
      ) : null}
    </section>
  )
}
