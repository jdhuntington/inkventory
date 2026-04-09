export interface Pen {
  id: number
  brand: string
  line: string
  model: string
  nibSize: string
  nibMaterial: string
  color: string
  fillingMechanism: string
  notes: string
  acquiredDate: string
  createdAt: string
  updatedAt: string
  photoCount: number
  currentInk: string
}

export interface Ink {
  id: number
  brand: string
  line: string
  name: string
  colorHex: string
  properties: string
  notes: string
  acquiredDate: string
  createdAt: string
  updatedAt: string
  photoCount: number
  sampleCount: number
  inUse: boolean
}

export interface Fill {
  id: number
  penId: number
  inkId: number
  filledAt: string
  cleanedAt: string
  rating: number
  notes: string
  createdAt: string
  penBrand: string
  penLine: string
  penModel: string
  inkBrand: string
  inkLine: string
  inkName: string
  inkColor: string
}

export interface PhotoMeta {
  id: number
  entityType: string
  entityId: number
  filename: string
  contentType: string
  caption: string
  createdAt: string
}

export interface Paper {
  id: number
  manufacturer: string
  name: string
  format: string
  size: string
  color: string
  weightGsm: number
  ruling: string
  tooth: string
  coating: string
  notes: string
  acquiredDate: string
  createdAt: string
  updatedAt: string
  photoCount: number
}

export interface WritingSample {
  id: number
  filename: string
  contentType: string
  caption: string
  notes: string
  createdAt: string
  regionCount: number
}

export interface SampleRegion {
  id: number
  writingSampleId: number
  xPct: number
  yPct: number
  wPct: number
  hPct: number
  penId: number | null
  inkId: number | null
  paperId: number | null
  nibDescription: string
  notes: string
  createdAt: string
  penBrand: string
  penModel: string
  inkBrand: string
  inkName: string
  inkColor: string
  paperMfr: string
  paperName: string
}

export interface Stats {
  totalPens: number
  totalInks: number
  totalPapers: number
  currentlyInked: number
  totalFills: number
  writingSamples: number
}
