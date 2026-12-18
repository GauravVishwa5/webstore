import { TopNav } from '@astryxdesign/core/TopNav'
import { Button } from '@astryxdesign/core/Button'
import { IconButton } from '@astryxdesign/core/IconButton'
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { Link } from '@astryxdesign/core/Link'
import { HStack } from '@astryxdesign/core/HStack'
import { Text } from '@astryxdesign/core/Text'
import { Icon } from '@astryxdesign/core/Icon'
import { SunMoon, Menu, MessageSquare } from 'lucide-react'
import type { ThemePref } from '../types'

interface HeaderNavProps {
  selectedProductName?: string
  themePref: ThemePref
  onCycleTheme: () => void
  onOpenContact: (productName?: string) => void
  onNavigate: (href: string) => void
}

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/#products' },
  { label: 'Services', href: '/#services' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '#contact' }
]

export function HeaderNav({
  selectedProductName,
  themePref,
  onCycleTheme,
  onOpenContact,
  onNavigate
}: HeaderNavProps) {
  return (
    <header className="ws-header-wrap">
      <div className="ws-container">
        <TopNav
          label="WebStore navigation"
          heading={
            <a
              className="ws-brand"
              href="/"
              onClick={e => {
                e.preventDefault()
                onNavigate('/')
              }}
            >
              <img src="/webstore.svg" alt="" width={28} height={28} />
              <Text weight="bold" size="xl">WebStore</Text>
            </a>
          }
          startContent={
            <nav className="ws-nav-links" aria-label="Primary links">
              {NAV_ITEMS.map(item => (
                <Link
                  key={item.label}
                  href={item.href}
                  color="secondary"
                  weight="medium"
                  size="sm"
                  onClick={e => {
                    if (item.href === '/' || item.href.startsWith('/#')) {
                      e.preventDefault()
                      onNavigate(item.href)
                    }
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          }
          endContent={
            <HStack gap={1.5} vAlign="center">
              <IconButton
                label={`Theme (${themePref})`}
                tooltip={`Theme: ${themePref}`}
                variant="ghost"
                icon={<Icon icon={SunMoon} />}
                data-action="theme"
                onClick={onCycleTheme}
              />
              <Button
                label="Contact Developer"
                variant="primary"
                size="sm"
                icon={<Icon icon={MessageSquare} size="sm" />}
                onClick={() => onOpenContact(selectedProductName)}
              />
              <span className="ws-mobile-menu">
                <DropdownMenu
                  alignment="end"
                  renderTrigger={props => (
                    <IconButton
                      label="Menu"
                      tooltip="Menu"
                      variant="ghost"
                      icon={<Icon icon={Menu} />}
                      {...props}
                    />
                  )}
                  items={NAV_ITEMS.map(item => ({
                    label: item.label,
                    onClick: () => {
                      if (item.href === '#contact') {
                        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
                      } else {
                        onNavigate(item.href)
                      }
                    }
                  }))}
                />
              </span>
            </HStack>
          }
        />
      </div>
    </header>
  )
}
