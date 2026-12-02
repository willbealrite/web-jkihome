function PlaceholderPage({ eyebrow = 'JKI HOME CHURCH', title, description }) {
  return (
    <section className="container-shell flex min-h-[65vh] flex-col justify-center py-24">
      <p className="section-label">{eyebrow}</p>

      <h1 className="section-title mt-5 max-w-4xl">
        {title}
      </h1>

      <p className="section-description mt-6">
        {description || 'Halaman ini sedang dipersiapkan. Nantikan informasi selengkapnya.'}
      </p>
    </section>
  )
}

export default PlaceholderPage
