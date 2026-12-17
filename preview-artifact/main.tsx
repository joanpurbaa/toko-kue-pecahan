import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@/app/globals.css'
import Landing from '@/app/page'
import About from '@/app/tentang/page'
import { Profiles } from '@/screens/profiles'
import { LevelMap } from '@/screens/map'
import { LevelRunner } from '@/screens/level-runner'
import { FinalExam } from '@/screens/final-exam'
import { TeacherMode } from '@/screens/teacher'
import type { LevelId } from '@/engine/types'

const routeOf = () => window.location.hash.replace('#', '')

const Screen = ({ route }: { route: string }) => {
  const level = route.match(/^level-([1-5])$/)
  if (level) return <LevelRunner key={route} level={Number(level[1]) as LevelId} />
  switch (route) {
    case 'main':
      return <Profiles />
    case 'peta':
      return <LevelMap />
    case 'ujian-akhir':
      return <FinalExam />
    case 'guru':
      return <TeacherMode />
    case 'tentang':
      return <About />
    default:
      return <Landing />
  }
}

const App = () => {
  const [route, setRoute] = useState(routeOf)
  useEffect(() => {
    const onHash = () => {
      const next = routeOf()
      setRoute(next)
      const anchor = document.getElementById(next)
      if (anchor) anchor.scrollIntoView()
      else window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return <Screen route={route} />
}

const root = document.getElementById('root')
if (root) createRoot(root).render(<StrictMode><App /></StrictMode>)
