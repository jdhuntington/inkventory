import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import PhotoGallery from '../components/PhotoGallery'
import { Heading, Subheading } from '../catalyst/heading'
import { Text } from '../catalyst/text'
import { Divider } from '../catalyst/divider'
import { Button } from '../catalyst/button'
import { DescriptionList, DescriptionTerm, DescriptionDetails } from '../catalyst/description-list'
import type { Paper } from '../types'

export default function PaperDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [paper, setPaper] = useState<Paper | null>(null)

  useEffect(() => {
    api.getPaper(Number(id)).then(setPaper)
  }, [id])

  const handleDelete = async () => {
    if (!confirm(`Delete ${paper?.manufacturer} ${paper?.name}?`)) return
    await api.deletePaper(Number(id))
    navigate('/papers')
  }

  if (!paper) return <div className="text-center py-12 text-zinc-400 text-sm/6">Loading...</div>

  return (
    <div>
      <div className="flex items-start justify-between">
        <Heading>{paper.manufacturer} {paper.name}</Heading>
        {isAuthenticated && (
          <div className="flex gap-2">
            <Button outline href={`/papers/${paper.id}/edit`}>Edit</Button>
            <Button plain onClick={handleDelete} className="text-red-600">Delete</Button>
          </div>
        )}
      </div>
      <Divider className="mt-4 mb-6" />

      <div className="grid md:grid-cols-2 gap-8">
        <section>
          <Subheading>Details</Subheading>
          <Divider soft className="mt-2 mb-4" />
          <DescriptionList>
            <DescriptionTerm>Manufacturer</DescriptionTerm>
            <DescriptionDetails>{paper.manufacturer}</DescriptionDetails>
            <DescriptionTerm>Name</DescriptionTerm>
            <DescriptionDetails>{paper.name}</DescriptionDetails>
            {paper.format && <>
              <DescriptionTerm>Format</DescriptionTerm>
              <DescriptionDetails>{paper.format}</DescriptionDetails>
            </>}
            {paper.size && <>
              <DescriptionTerm>Size</DescriptionTerm>
              <DescriptionDetails>{paper.size}</DescriptionDetails>
            </>}
            {paper.color && <>
              <DescriptionTerm>Color</DescriptionTerm>
              <DescriptionDetails>{paper.color}</DescriptionDetails>
            </>}
            {paper.weightGsm > 0 && <>
              <DescriptionTerm>Weight</DescriptionTerm>
              <DescriptionDetails>{paper.weightGsm} gsm</DescriptionDetails>
            </>}
            {paper.ruling && <>
              <DescriptionTerm>Ruling</DescriptionTerm>
              <DescriptionDetails>{paper.ruling}</DescriptionDetails>
            </>}
            {paper.tooth && <>
              <DescriptionTerm>Tooth</DescriptionTerm>
              <DescriptionDetails>{paper.tooth}</DescriptionDetails>
            </>}
            {paper.coating && <>
              <DescriptionTerm>Coating</DescriptionTerm>
              <DescriptionDetails>{paper.coating}</DescriptionDetails>
            </>}
            {paper.acquiredDate && <>
              <DescriptionTerm>Acquired</DescriptionTerm>
              <DescriptionDetails>{paper.acquiredDate}</DescriptionDetails>
            </>}
          </DescriptionList>
          {paper.notes && (
            <>
              <Divider soft className="my-4" />
              <Text className="whitespace-pre-wrap">{paper.notes}</Text>
            </>
          )}
        </section>

        <PhotoGallery entityType="papers" entityId={paper.id} />
      </div>
    </div>
  )
}
