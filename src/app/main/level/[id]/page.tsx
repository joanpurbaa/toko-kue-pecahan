import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LEVELS } from '@/content/levels'
import type { LevelId } from '@/engine/types'
import { LevelRunner } from '@/screens/level-runner'

type Params = { params: Promise<{ id: string }> }

export const generateStaticParams = () => ['1', '2', '3', '4', '5'].map((id) => ({ id }))
export const dynamicParams = false

const toLevel = (id: string): LevelId | null => (['1', '2', '3', '4', '5'].includes(id) ? (Number(id) as LevelId) : null)

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const level = toLevel((await params).id)
  return { title: level ? LEVELS[level].title : 'Level' }
}

const Page = async ({ params }: Params) => {
  const level = toLevel((await params).id)
  if (!level) notFound()
  return <LevelRunner level={level} />
}
export default Page
