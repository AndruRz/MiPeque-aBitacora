import Navbar from '../components/Navbar/Navbar';
import Hero from '../components/Hero/Hero';
import QueEs from '../components/QueEs/QueEs';
import ComoFunciona from '../components/ComoFunciona/ComoFunciona';
import Funciones from '../components/Funciones/Funciones';
import Companeros from '../components/Companeros/Companeros';
import CtaFinal from '../components/CtaFinal/CtaFinal';
import Footer from '../components/Footer/Footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <QueEs />
        <ComoFunciona />
        <Funciones />
        <Companeros />
        <CtaFinal />
      </main>
      <Footer />
    </>
  );
}
