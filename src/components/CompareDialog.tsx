import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { VStack } from '@astryxdesign/core/VStack'
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHeaderCell } from '@astryxdesign/core/Table'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import type { Product } from '../types'

interface CompareDialogProps {
  isOpen: boolean
  products: Product[]
  onClose: () => void
  onNavigate: (href: string) => void
}

export function CompareDialog({ isOpen, products, onClose, onNavigate }: CompareDialogProps) {
  if (products.length !== 2) return null
  const [a, b] = products

  const rows: { label: string; get: (p: Product) => string }[] = [
    { label: 'Availability', get: p => p.status || 'Ask the developer' },
    { label: 'Platforms', get: p => p.platforms || 'Ask the developer' },
    { label: 'Key features', get: p => p.features.slice(0, 3).join(' · ') },
    { label: 'Technology', get: p => p.stack || 'Ask the developer' },
    { label: 'Pricing', get: p => p.price || 'Ask the developer' }
  ]

  return (
    <Dialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose() }} width={720}>
      <VStack gap={3} padding={4}>
        <DialogHeader title="Compare products" onOpenChange={open => { if (!open) onClose() }} />
        <Table label="Product comparison" dividers="rows">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Specification</TableHeaderCell>
              <TableHeaderCell>
                <Link
                  href={`/products/${encodeURIComponent(a.slug)}`}
                  onClick={e => {
                    e.preventDefault()
                    onClose()
                    onNavigate(`/products/${encodeURIComponent(a.slug)}`)
                  }}
                >
                  {a.name}
                </Link>
              </TableHeaderCell>
              <TableHeaderCell>
                <Link
                  href={`/products/${encodeURIComponent(b.slug)}`}
                  onClick={e => {
                    e.preventDefault()
                    onClose()
                    onNavigate(`/products/${encodeURIComponent(b.slug)}`)
                  }}
                >
                  {b.name}
                </Link>
              </TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(r => (
              <TableRow key={r.label}>
                <TableCell><Text weight="semibold" size="sm">{r.label}</Text></TableCell>
                <TableCell><Text size="sm" color="secondary">{r.get(a)}</Text></TableCell>
                <TableCell><Text size="sm" color="secondary">{r.get(b)}</Text></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </VStack>
    </Dialog>
  )
}
