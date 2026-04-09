import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import PhotoGallery from '../components/PhotoGallery'
import { Heading, Subheading } from '../catalyst/heading'
import { Text } from '../catalyst/text'
import { Divider } from '../catalyst/divider'
import { Badge } from '../catalyst/badge'
import { Button } from '../catalyst/button'
import { DescriptionList, DescriptionTerm, DescriptionDetails } from '../catalyst/description-list'
import type { Ink, Fill } from '../types'

export default function InkDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [ink, setInk] = useState<Ink | null>(null)
  const [fills, setFills] = useState<Fill[]>([])

  useEffect(() => {
    const inkId = Number(id)
    api.getInk(inkId).then(setInk)
    api.listInkFills(inkId).then(setFills)
  }, [id])

  const handleDelete = async () => {
    if (!confirm(`Delete ${ink?.brand} ${ink?.name}?`)) return
    await api.deleteInk(Number(id))
    navigate('/inks')
  }

  if (!ink) return <div className="text-center py-12 text-zinc-400 text-sm/6">Loading...</div>

  return (
    <div>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {ink.colorHex && (
            <div className="w-14 h-14 rounded-full ring-1 ring-inset ring-zinc-950/10 shadow-sm" style={{ backgroundColor: ink.colorHex }} />
          )}
          <div>
            <Heading>{[ink.brand, ink.line, ink.name].filter(Boolean).join(' ')}</Heading>
            {ink.inUse && <Badge color="emerald" className="mt-1">Currently in use</Badge>}
          </div>
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Button outline href={`/inks/${ink.id}/edit`}>Edit</Button>
            <Button plain onClick={handleDelete} className="text-red-600">Delete</Button>
          </div>
        )}
      </div>
      <Divider className="mt-4 mb-6" />

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <section>
            <Subheading>Details</Subheading>
            <Divider soft className="mt-2 mb-4" />
            <DescriptionList>
              <DescriptionTerm>Brand</DescriptionTerm>
              <DescriptionDetails>{ink.brand}</DescriptionDetails>
              {ink.line && <>
                <DescriptionTerm>Line</DescriptionTerm>
                <DescriptionDetails>{ink.line}</DescriptionDetails>
              </>}
              <DescriptionTerm>Name</DescriptionTerm>
              <DescriptionDetails>{ink.name}</DescriptionDetails>
              {ink.properties && <>
                <DescriptionTerm>Properties</DescriptionTerm>
                <DescriptionDetails>{ink.properties}</DescriptionDetails>
              </>}
              {ink.acquiredDate && <>
                <DescriptionTerm>Acquired</DescriptionTerm>
                <DescriptionDetails>{ink.acquiredDate}</DescriptionDetails>
              </>}
            </DescriptionList>
            {ink.notes && (
              <>
                <Divider soft className="my-4" />
                <Text className="whitespace-pre-wrap">{ink.notes}</Text>
              </>
            )}
          </section>

          <PhotoGallery entityType="inks" entityId={ink.id} />
        </div>

        <div className="space-y-6">
          {/* Ink samples */}
          <PhotoGallery entityType="samples" entityId={ink.id} />

          {/* Fill history */}
          <section>
            <Subheading>Used In</Subheading>
            <Divider soft className="mt-2 mb-4" />
            {fills.length === 0 ? (
              <Text>Not used yet</Text>
            ) : (
              <div className="space-y-2">
                {fills.map(fill => (
                  <div key={fill.id} className="bg-white rounded-lg ring-1 ring-zinc-950/5 p-3 flex items-center gap-3">
                    <div className="flex-1">
                      <Link to={`/pens/${fill.penId}`} className="text-sm/6 font-medium text-zinc-950 hover:text-zinc-700">
                        {[fill.penBrand, fill.penLine, fill.penModel].filter(Boolean).join(' ')}
                      </Link>
                      <p className="text-xs text-zinc-400">
                        {fill.filledAt}{fill.cleanedAt ? ` — ${fill.cleanedAt}` : ' (active)'}
                      </p>
                    </div>
                    {isAuthenticated && (
                      <Button plain href={`/fills/${fill.id}/edit`} className="text-xs">Edit</Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
