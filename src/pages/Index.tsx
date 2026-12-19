import { Header } from "../components/Header";
import { Hero } from "../components/Hero";
import { About } from "../components/About";
import { Experience } from "../components/Experience";
import { Projects } from "../components/Projects";
import { Achievements } from "../components/Achievements";
import { Toolbox } from "../components/Toolbox";
import { Contact } from "../components/Contact";
import { Footer } from "../components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-ground text-dim">
      <Header />
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Achievements />
        <Toolbox />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
