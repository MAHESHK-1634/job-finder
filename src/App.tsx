import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { Toaster } from 'sonner'
import { AppProvider } from '@/context/AppContext'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { AppRoutes } from '@/routes/AppRoutes'

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster richColors position="top-right" />
          </BrowserRouter>
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  )
}
