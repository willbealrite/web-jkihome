import { useEffect, useState } from 'react'
import { getCurrentTheme } from '../../services/publicContentService'

function AnnualThemeBar() {
  const [currentTheme, setCurrentTheme] = useState(null)

  useEffect(() => {
    let active = true

    getCurrentTheme()
      .then((data) => {
        if (active) setCurrentTheme(data)
      })
      .catch((error) => {
        console.error('Gagal memuat tema tahunan:', error)
      })

    return () => {
      active = false
    }
  }, [])

  const year = currentTheme?.year || new Date().getFullYear()
  const theme = currentTheme?.annualTheme?.title || 'THE YEAR OF PREPARATION'

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-white/10 bg-[#171717]/95 px-4 py-4 text-center text-xs font-semibold tracking-wider text-silver backdrop-blur-xl sm:text-sm">
      {year} {theme}
    </div>
  )
}

export default AnnualThemeBar
