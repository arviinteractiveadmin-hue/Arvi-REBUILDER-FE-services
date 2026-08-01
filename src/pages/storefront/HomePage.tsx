import { HomepageRenderer } from '../../features/homepage/HomepageRenderer'
import { useConfigStore } from '../../stores'

export function HomePage() {
  const sections = useConfigStore((state) => state.homepage)
  return <HomepageRenderer sections={sections} />
}
