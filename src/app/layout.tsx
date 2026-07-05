import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FuelTrip — Personal fuel cost calculator',
  description:
    'Calculate fill-up cost and trip fuel expenses using your saved vehicle specs and the gas price at your station.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background antialiased text-text">
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 shadow-sm backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center gap-2.5 px-4 py-3.5 sm:px-6">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-highlight text-lg"
              aria-hidden
            >
              ⛽
            </span>
            <span className="text-lg font-bold tracking-tight text-text">
              FuelTrip
            </span>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-border py-6 text-center text-sm text-text-secondary">
          Vehicle MPG data from EPA Fuel Economy (fueleconomy.gov)
        </footer>
      </body>
    </html>
  )
}
