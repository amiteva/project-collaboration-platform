import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import Providers from '@/components/Providers'

export const metadata = {
  title: 'Collaboration Platform',
  description: 'Internal project collaboration and task management tool',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider>
          <Providers>{children}</Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  )
}
