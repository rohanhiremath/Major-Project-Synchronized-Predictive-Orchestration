import { createContext, useContext, useState, ReactNode, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface TabsCtx { active: string; setActive: (id: string) => void }
const TabsContext = createContext<TabsCtx | null>(null)
function useTabsCtx() {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error('Tabs sub-component must be inside <Tabs>')
  return ctx
}

interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  defaultTab: string
  children: ReactNode
}
export function Tabs({ defaultTab, children, className, ...props }: TabsProps) {
  const [active, setActive] = useState(defaultTab)
  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <div className={cn('flex flex-col', className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export function TabList({ children, className }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div role="tablist" className={cn('flex gap-1 border-b border-gray-200', className)}>
      {children}
    </div>
  )
}

interface TabProps extends HTMLAttributes<HTMLButtonElement> {
  id: string
  children: ReactNode
}
export function Tab({ id, children, className }: TabProps) {
  const { active, setActive } = useTabsCtx()
  const selected = active === id
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={`tabpanel-${id}`}
      id={`tab-${id}`}
      onClick={() => setActive(id)}
      className={cn(
        'border-b-2 px-4 py-2.5 text-label font-medium transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2',
        selected
          ? 'border-predictive-600 text-gray-950'
          : 'border-transparent text-gray-700 hover:text-gray-950',
        className,
      )}
    >
      {children}
    </button>
  )
}

interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  id: string
  children: ReactNode
}
export function TabPanel({ id, children, className, ...props }: TabPanelProps) {
  const { active } = useTabsCtx()
  if (active !== id) return null
  return (
    <div
      role="tabpanel"
      id={`tabpanel-${id}`}
      aria-labelledby={`tab-${id}`}
      tabIndex={0}
      className={cn('pt-6 focus-visible:outline-none', className)}
      {...props}
    >
      {children}
    </div>
  )
}
