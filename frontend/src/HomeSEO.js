import SEO from "./components/SEO/SEO";

function HomeSEO() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Samarveer Auto & Lubes Pvt. Ltd.",
      "url": "https://samarveerautoandlubes.com",
      "logo": "https://samarveerautoandlubes.com/logo.png",
      "email": "Info@samarveerautoandlube.com",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "Samarveer Auto & Lubes Pvt. Ltd.",
      "url": "https://samarveerautoandlubes.com/",
    },
  ];

  return (
    <SEO
      title="Coal Mining, Logistics & Mineral Transportation | Samarveer Auto & Lubes Pvt. Ltd."
      description="Samarveer provides integrated coal mining support, overburden removal, coal and mineral transportation, industrial fuel and automotive product solutions."
      path="/"
      jsonLd={jsonLd}
    />
  );
}

export default HomeSEO;