import Navbar from '../components/Navbar/Navbar';
import NosotrosHero from '../components/NosotrosHero/NosotrosHero';
import Historia from '../components/Historia/Historia';
import CardsSection from '../components/CardsSection/CardsSection';
import Futuro from '../components/Futuro/Futuro';
import Equipo from '../components/Equipo/Equipo';
import CtaFinal from '../components/CtaFinal/CtaFinal';
import Footer from '../components/Footer/Footer';
import { COMUNIDAD, PROPOSITOS } from '../data/nosotros';

export default function Nosotros() {
  return (
    <>
      <Navbar />
      <main>
        <NosotrosHero />
        <Historia />
        <CardsSection
          id="que-buscamos"
          title="Qué buscamos con este proyecto"
          sub="Mi Pequeña Bitácora no es solo una app: es una forma de volver a mirar lo que nos rodea."
          items={PROPOSITOS}
        />
        <CardsSection
          id="para-quien"
          title="Una comunidad para todos"
          sub="Queremos que en la bitácora convivan quienes saben mucho y quienes apenas empiezan."
          items={COMUNIDAD}
        />
        <Futuro />
        <Equipo />
        <CtaFinal />
      </main>
      <Footer />
    </>
  );
}
