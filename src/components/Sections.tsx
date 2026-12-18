import { VStack } from '@astryxdesign/core/VStack'
import { HStack } from '@astryxdesign/core/HStack'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { Card } from '@astryxdesign/core/Card'
import { Button } from '@astryxdesign/core/Button'
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible'
import { Link } from '@astryxdesign/core/Link'
import { Icon } from '@astryxdesign/core/Icon'
import { MessageSquare, Mail, Phone } from 'lucide-react'
import type { SiteData } from '../types'

interface SectionsProps {
  site: SiteData
  selectedProductName?: string
  showHomeSections: boolean
  onOpenContact: (opts?: { product?: string; project?: boolean; serviceTitle?: string }) => void
}

const STEPS = [
  ['Explore products', 'Choose a product.'],
  ['Request a Demo', 'Try a walkthrough.'],
  ['Discuss Requirements', 'Agree on scope and pricing.'],
  ['Get Started', 'Start implementation.']
]

export function Sections({ site, selectedProductName, showHomeSections, onOpenContact }: SectionsProps) {
  const waHref = site.contact.whatsapp
    ? `https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
        selectedProductName
          ? `Hello, I am interested in ${selectedProductName}. I would like to know more about its features, pricing and demonstration.`
          : 'Hello, I would like to discuss a software project.'
      )}`
    : ''

  return (
    <VStack gap={8}>
      {showHomeSections && (
        <>
          <section id="services" aria-labelledby="services-heading">
            <VStack gap={4}>
              <Heading level={2} id="services-heading">Developer services</Heading>
              <div className="ws-services-grid">
                {site.services.map(([title, body]) => (
                  <Card key={title} padding={4}>
                    <Collapsible trigger={<Text weight="semibold" size="base">{title}</Text>} defaultIsOpen={false}>
                      <VStack gap={2}>
                        <Text size="sm" color="secondary">{body}</Text>
                        <Button
                          label="Contact developer"
                          variant="secondary"
                          size="sm"
                          onClick={() => onOpenContact({ project: true, serviceTitle: title })}
                        />
                      </VStack>
                    </Collapsible>
                  </Card>
                ))}
              </div>
            </VStack>
          </section>

          <section aria-labelledby="project-cta-heading">
            <Card padding={6} variant="purple">
              <VStack gap={3}>
                <Heading level={2} id="project-cta-heading">Discuss a project</Heading>
                <Text size="base">{site.copy.projectIntro}</Text>
                <HStack>
                  <Button
                    label="Discuss Your Project"
                    variant="primary"
                    size="lg"
                    onClick={() => onOpenContact({ project: true })}
                  />
                </HStack>
              </VStack>
            </Card>
          </section>

          <section aria-labelledby="how-heading">
            <VStack gap={4}>
              <Heading level={2} id="how-heading">How it works</Heading>
              <div className="ws-steps-grid">
                {STEPS.map(([title, body], idx) => (
                  <Card key={title} padding={4}>
                    <VStack gap={1}>
                      <Text weight="bold" size="sm" color="accent">{`0${idx + 1}`}</Text>
                      <Heading level={3}>{title}</Heading>
                      <Text size="sm" color="secondary">{body}</Text>
                    </VStack>
                  </Card>
                ))}
              </div>
            </VStack>
          </section>

          <section id="about" aria-labelledby="about-heading">
            <VStack gap={2} className="ws-about-copy">
              <Heading level={2} id="about-heading">About the developer</Heading>
              <Text size="lg" color="secondary">{site.copy.about}</Text>
            </VStack>
          </section>
        </>
      )}

      <section id="contact" aria-labelledby="contact-heading">
        <Card padding={5}>
          <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Heading level={2} id="contact-heading">Contact the developer</Heading>
              <Text size="sm" color="secondary">
                Ask about product licensing, customisation, or a new application.
              </Text>
            </VStack>
            <HStack gap={2} wrap="wrap" vAlign="center">
              <Button
                label="Contact Developer"
                variant="primary"
                size="lg"
                icon={<Icon icon={MessageSquare} />}
                onClick={() => onOpenContact({ product: selectedProductName })}
              />
              {site.contact.email && (
                <Link href={`mailto:${site.contact.email}`} size="sm">
                  <HStack gap={1} vAlign="center">
                    <Icon icon={Mail} size="sm" />
                    <span>{site.contact.email}</span>
                  </HStack>
                </Link>
              )}
              {site.contact.phone && (
                <Link href={`tel:${site.contact.phone}`} size="sm">
                  <HStack gap={1} vAlign="center">
                    <Icon icon={Phone} size="sm" />
                    <span>{site.contact.phone}</span>
                  </HStack>
                </Link>
              )}
              {waHref && (
                <Link href={waHref} isExternalLink size="sm">WhatsApp</Link>
              )}
            </HStack>
          </HStack>
        </Card>
      </section>
    </VStack>
  )
}
