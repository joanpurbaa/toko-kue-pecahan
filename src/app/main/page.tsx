import type { Metadata } from 'next'
import { Profiles } from '@/screens/profiles'

export const metadata: Metadata = { title: 'Main' }

const Page = () => <Profiles />
export default Page
