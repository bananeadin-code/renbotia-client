import { LandingNav } from '../../components/landing/LandingNav.jsx';
import { LandingHero } from '../../components/landing/LandingHero.jsx';
import { TryYourBusiness } from '../../components/landing/TryYourBusiness.jsx';
import { FeatureCards } from '../../components/landing/FeatureCards.jsx';
import { InsideTour } from '../../components/landing/InsideTour.jsx';
import { ChannelsShowcase } from '../../components/landing/ChannelsShowcase.jsx';
import { SolutionsBento } from '../../components/landing/SolutionsBento.jsx';
import { PricingPreview } from '../../components/landing/PricingPreview.jsx';
import { Faq, FAQS } from '../../components/landing/Faq.jsx';
import { LandingFooter } from '../../components/landing/LandingFooter.jsx';
import { StickyMobileCTA } from '../../components/landing/StickyMobileCTA.jsx';
import { SupportWidget } from '../../components/whatsapp/SupportWidget.jsx';
import { useSeo, SITE_URL } from '../../lib/seo.js';
import { PAGE_SEO } from '../../content/pages.js';

// Datos estructurados FAQPage: Google puede mostrar estas preguntas directo en
// resultados (rich result), subiendo el CTR sin contenido extra.
const FAQ_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

/**
 * Portada pública — diseño Figma "Proposal OB RenBot IA" (versión final, la de
 * la derecha). Secciones: hero, simulador, beneficios, recorrido del panel,
 * canales, soluciones, planes, FAQ y CTA + footer. Los colores de las secciones
 * claras cambian con el tema (tokens `lp-*` en index.css); las oscuras son
 * iguales en ambos temas.
 */
export default function Landing() {
  useSeo({
    ...PAGE_SEO.home,
    image: `${SITE_URL}/og-cover-v2.png`,
    jsonLd: FAQ_JSONLD,
  });

  return (
    <div id="top" className="lp flex min-h-screen flex-col bg-lp-page">
      <LandingNav />
      <main className="flex-1">
        <LandingHero />
        <section id="pruebalo" className="scroll-mt-24 bg-lp-page">
          <TryYourBusiness />
        </section>
        <FeatureCards />
        <InsideTour />
        <ChannelsShowcase />
        <SolutionsBento />
        <PricingPreview />
        <Faq />
      </main>
      <LandingFooter />
      <StickyMobileCTA />
      <SupportWidget mobileRaised />
    </div>
  );
}
