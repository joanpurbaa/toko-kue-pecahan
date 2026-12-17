import type { Metadata } from 'next'
import { TeacherMode } from '@/screens/teacher'

export const metadata: Metadata = { title: 'Mode Guru' }

const Page = () => <TeacherMode />
export default Page
