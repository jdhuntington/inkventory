import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import PhotoGallery from '../components/PhotoGallery'
import { Heading, Subheading } from '../catalyst/heading'
import { Text } from '../catalyst/text'
import { Divider } from '../catalyst/divider'
import { Button } from '../catalyst/button'
import { DescriptionList, DescriptionTerm, DescriptionDetails } from '../catalyst/description-list'
import type { Pen, Fill } from '../types'

export default function PenDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [pen, setPen] = useState<Pen | null>(null)
  const [fills, setFills] = useState<Fill[]>([])

  useEffect(() => {
    const penId = Number(id)
    api.getPen(penId).then(setPen)
    api.listPenFills(penId).then(setFills)
  }, [id])

  const handleDelete = async () => {
    if (!confirm(`Delete ${pen?.brand} ${pen?.model}?`)) return
    await api.deletePen(Number(id))
    navigate('/pens')
  }

  if (!pen) return <div className="text-center py-12 text-zinc-400 text-sm/6">Loading...</div>

  const activeFills = fills.filter(f => !f.cleanedAt)
  const pastFills = fills.filter(f => f.cleanedAt)

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <Heading>{[pen.brand, pen.line, pen.model].filter(Boolean).join(' ')}</Heading>
          {pen.currentInk && (
            <Text className="mt-1">Currently inked with <span className="text-emerald-600 font-medium">{pen.currentInk}</span></Text>
          )}
        </div>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Button outline href={`/pens/${pen.id}/edit`}>Edit</Button>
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
              <DescriptionDetails>{pen.brand}</DescriptionDetails>
              {pen.line && <>
                <DescriptionTerm>Line</DescriptionTerm>
                <DescriptionDetails>{pen.line}</DescriptionDetails>
              </>}
              <DescriptionTerm>Model</DescriptionTerm>
              <DescriptionDetails>{pen.model}</DescriptionDetails>
              {pen.nibSize && <>
                <DescriptionTerm>Nib Size</DescriptionTerm>
                <DescriptionDetails>{pen.nibSize}</DescriptionDetails>
              </>}
              {pen.nibMaterial && <>
                <DescriptionTerm>Nib Material</DescriptionTerm>
                <DescriptionDetails>{pen.nibMaterial}</DescriptionDetails>
              </>}
              {pen.color && <>
                <DescriptionTerm>Color</DescriptionTerm>
                <DescriptionDetails>{pen.color}</DescriptionDetails>
              </>}
              {pen.fillingMechanism && <>
                <DescriptionTerm>Filling</DescriptionTerm>
                <DescriptionDetails>{pen.fillingMechanism}</DescriptionDetails>
              </>}
              {pen.acquiredDate && <>
                <DescriptionTerm>Acquired</DescriptionTerm>
                <DescriptionDetails>{pen.acquiredDate}</DescriptionDetails>
              </>}
            </DescriptionList>
            {pen.notes && (
              <>
                <Divider soft className="my-4" />
                <Text className="whitespace-pre-wrap">{pen.notes}</Text>
              </>
            )}
          </section>
        </div>

        <div>
          <PhotoGallery entityType="pens" entityId={pen.id} />
        </div>
      </div>

      {/* Fill history */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <Subheading>Ink History</Subheading>
          {isAuthenticated && (
            <Button outline href={`/fills/new?penId=${pen.id}`}>Fill This Pen</Button>
          )}
        </div>
        <Divider soft className="mt-2 mb-4" />

        {activeFills.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm/6 font-medium text-emerald-600 mb-2">Active</h3>
            {activeFills.map(fill => (
              <FillRow key={fill.id} fill={fill} isAuthenticated={isAuthenticated} onClean={() => {
                api.cleanFill(fill.id).then(() => {
                  api.listPenFills(Number(id)).then(setFills)
                  api.getPen(Number(id)).then(setPen)
                })
              }} />
            ))}
          </div>
        )}

        {pastFills.length > 0 && (
          <div>
            <h3 className="text-sm/6 font-medium text-zinc-500 mb-2">Previous</h3>
            {pastFills.map(fill => (
              <FillRow key={fill.id} fill={fill} isAuthenticated={isAuthenticated} />
            ))}
          </div>
        )}

        {fills.length === 0 && (
          <Text>No fill history yet</Text>
        )}
      </div>
    </div>
  )
}

function FillRow({ fill, isAuthenticated, onClean }: { fill: Fill; isAuthenticated: boolean; onClean?: () => void }) {
  return (
    <div className="bg-white rounded-lg ring-1 ring-zinc-950/5 p-3 mb-2 flex items-center gap-3">
      {fill.inkColor && (
        <div className="w-6 h-6 rounded-full shrink-0 ring-1 ring-inset ring-zinc-950/10" style={{ backgroundColor: fill.inkColor }} />
      )}
      <div className="flex-1 min-w-0">
        <Link to={`/inks/${fill.inkId}`} className="text-sm/6 font-medium text-zinc-950 hover:text-zinc-700">
          {[fill.inkBrand, fill.inkLine, fill.inkName].filter(Boolean).join(' ')}
        </Link>
        <p className="text-xs text-zinc-400">
          {fill.filledAt}{fill.cleanedAt ? ` — ${fill.cleanedAt}` : ''}
        </p>
      </div>
      {isAuthenticated && (
        <div className="flex gap-2">
          <Button plain href={`/fills/${fill.id}/edit`} className="text-xs">Edit</Button>
          {!fill.cleanedAt && onClean && (
            <Button outline onClick={onClean} className="text-xs">Clean</Button>
          )}
        </div>
      )}
    </div>
  )
}
