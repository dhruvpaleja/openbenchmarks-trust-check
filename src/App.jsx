import { SmoothScroll } from "./motion.jsx";
import Hero from "./Hero.jsx";
import { Strip, Nav, Marquee, Chart, Check, Kit, Role, Final } from "./Sections.jsx";

export default function App() {
  return (
    <>
      <SmoothScroll />
      <Strip />
      <Nav />
      <main id="top" className="pt-[94px]">
        <Hero />
        <Marquee />
        <Chart />
        <Check />
        <Kit />
        <Role />
        <Final />
      </main>
    </>
  );
}
