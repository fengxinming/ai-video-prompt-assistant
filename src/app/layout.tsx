import type { Metadata } from 'next'
import './globals.scss'
import AntdProvider from '@/components/AntdProvider'
import Header from '@/components/Header'
import ThemeProvider from '@/components/ThemeProvider'
import { THEME_STORAGE_KEY } from '@/utils/theme'

export const metadata: Metadata = {
  title: 'Prompt Tool',
  description: 'A powerful prompt parsing and editing tool',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var raw = localStorage.getItem('${THEME_STORAGE_KEY}');
                  if (raw) {
                    var parsed = JSON.parse(raw);
                    var mode = parsed && parsed.state && parsed.state.themeMode;
                    if (mode === 'light' || mode === 'dark') {
                      document.documentElement.setAttribute('data-theme', mode);
                      return;
                    }
                  }
                } catch (e) {}
                var isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
              })();
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <AntdProvider>
            <Header />
            <main>{children}</main>
          </AntdProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
