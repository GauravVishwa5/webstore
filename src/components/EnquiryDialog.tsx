import { useEffect, useState, type FormEvent } from 'react'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { VStack } from '@astryxdesign/core/VStack'
import { HStack } from '@astryxdesign/core/HStack'
import { TextInput } from '@astryxdesign/core/TextInput'
import { Selector } from '@astryxdesign/core/Selector'
import { TextArea } from '@astryxdesign/core/TextArea'
import { Button } from '@astryxdesign/core/Button'
import { Banner } from '@astryxdesign/core/Banner'
import { Link } from '@astryxdesign/core/Link'
import { useToast } from '@astryxdesign/core/Toast'
import type { EnquiryIntent, SiteData } from '../types'

interface EnquiryDialogProps {
  isOpen: boolean
  intent: EnquiryIntent | null
  site: SiteData
  onClose: () => void
}

const ENQUIRY_TYPES = [
  'Pricing enquiry',
  'Product purchase',
  'Request a demo',
  'Product customisation',
  'Custom software development',
  'Technical support',
  'Business partnership',
  'Other'
]

export function EnquiryDialog({ isOpen, intent, site, onClose }: EnquiryDialogProps) {
  const showToast = useToast()
  const isProject = !!intent?.project

  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [product, setProduct] = useState('')
  const [type, setType] = useState('Pricing enquiry')
  const [projectType, setProjectType] = useState('')
  const [platforms, setPlatforms] = useState('')
  const [budget, setBudget] = useState('')
  const [timeline, setTimeline] = useState('')
  const [preferred, setPreferred] = useState('Email')
  const [message, setMessage] = useState('')
  const [additional, setAdditional] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setError('')
    setSubmitted(false)
    setName('')
    setCompany('')
    setEmail('')
    setPhone('')
    setProduct(intent?.product || '')
    setType(intent?.type || 'Pricing enquiry')
    setProjectType(intent?.serviceTitle || '')
    setPlatforms('')
    setBudget('')
    setTimeline('')
    setPreferred('Email')
    setMessage('')
    setAdditional('')
  }, [isOpen, intent])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const payload: Record<string, string> = {
        name,
        company,
        email,
        phone,
        budget,
        preferred,
        message,
        website: ''
      }
      if (isProject) {
        payload.projectType = projectType
        payload.platforms = platforms
        payload.timeline = timeline
        payload.additional = additional
        payload.type = 'Custom software development'
      } else {
        payload.product = product
        payload.type = type
      }
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error || 'Could not submit enquiry. Check the fields and try again.')
        return
      }
      setSubmitted(true)
      showToast({ body: 'Enquiry sent. The developer will reply shortly.', type: 'success' })
    } catch {
      setError('Network error while sending enquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const waHref = site.contact.whatsapp
    ? `https://wa.me/${site.contact.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
        product
          ? `Hello, I am interested in ${product}. I would like to know more about its features, pricing and demonstration.`
          : 'Hello, I would like to discuss a software project.'
      )}`
    : ''

  const title = isProject
    ? 'Discuss Your Project'
    : intent?.type
      ? 'Request a Demo'
      : 'Contact Developer'

  return (
    <Dialog isOpen={isOpen} onOpenChange={open => { if (!open) onClose() }} width={640} purpose="form">
      <VStack gap={3} padding={4}>
        <DialogHeader title={title} onOpenChange={open => { if (!open) onClose() }} />

        {submitted ? (
          <VStack gap={3}>
            <Banner
              status="success"
              title="Enquiry received"
              description="Thank you — your message has been saved and will be answered via your preferred contact method."
              collapsible={false}
            />
            <Button label="Done" variant="primary" onClick={onClose} />
          </VStack>
        ) : (
          <form onSubmit={submit}>
            <VStack gap={3}>
              {error && <Banner status="error" title={error} collapsible={false} />}

              <div className="ws-form-grid">
                <TextInput label="Full name" isRequired value={name} onChange={setName} autoComplete="name" />
                <TextInput label="Company name" isOptional value={company} onChange={setCompany} autoComplete="organization" />
                <TextInput label="Email address" type="email" isRequired value={email} onChange={setEmail} autoComplete="email" />
                <TextInput
                  label="Phone number"
                  type="tel"
                  isOptional={preferred === 'Email'}
                  isRequired={preferred !== 'Email'}
                  value={phone}
                  onChange={setPhone}
                  autoComplete="tel"
                />

                {!isProject ? (
                  <>
                    <Selector
                      label="Product of interest"
                      value={product || '__general__'}
                      onChange={v => setProduct(!v || v === '__general__' ? '' : v)}
                      options={[
                        { value: '__general__', label: 'General enquiry' },
                        ...site.products.map(p => ({ value: p.name, label: p.name }))
                      ]}
                    />
                    <Selector
                      label="Enquiry type"
                      value={type}
                      onChange={v => { if (v) setType(v) }}
                      options={ENQUIRY_TYPES}
                    />
                  </>
                ) : (
                  <>
                    <TextInput
                      label="Project type"
                      placeholder="Website, app, automation…"
                      isRequired
                      value={projectType}
                      onChange={setProjectType}
                    />
                    <TextInput
                      label="Required platforms"
                      isRequired
                      value={platforms}
                      onChange={setPlatforms}
                    />
                    <TextInput
                      label="Expected timeline"
                      isRequired
                      value={timeline}
                      onChange={setTimeline}
                    />
                  </>
                )}

                <TextInput label="Estimated budget" isOptional value={budget} onChange={setBudget} />
                <Selector
                  label="Preferred contact method"
                  value={preferred}
                  onChange={v => { if (v) setPreferred(v) }}
                  options={['Email', 'Phone', 'WhatsApp']}
                />
              </div>

              <TextArea
                label={isProject ? 'Business requirements' : 'Project requirements or message'}
                isRequired
                rows={3}
                value={message}
                onChange={setMessage}
              />

              {isProject && (
                <TextArea
                  label="Additional information"
                  isOptional
                  rows={2}
                  value={additional}
                  onChange={setAdditional}
                />
              )}

              <Button label="Send Enquiry" type="submit" variant="primary" isLoading={submitting} width="100%" />
            </VStack>
          </form>
        )}

        {(site.contact.email || site.contact.phone || waHref) && (
          <HStack gap={3} wrap="wrap" vAlign="center">
            {site.contact.email && <Link href={`mailto:${site.contact.email}`} size="sm">{site.contact.email}</Link>}
            {site.contact.phone && <Link href={`tel:${site.contact.phone}`} size="sm">{site.contact.phone}</Link>}
            {waHref && <Link href={waHref} isExternalLink size="sm">WhatsApp</Link>}
          </HStack>
        )}
      </VStack>
    </Dialog>
  )
}
