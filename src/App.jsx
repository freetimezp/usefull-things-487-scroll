import TextReveal from "./components/TextReveal.jsx";

import img1 from "./assets/images/img1.jpg";
import img2 from "./assets/images/img2.jpg";
import img3 from "./assets/images/img3.jpg";

const App = () => {
    return (
        <main>
            <section className="h-screen flex items-center justify-center bg-[#050505] text-white">
                <h2 className="text-6xl font-bold">Scroll Experience</h2>
            </section>

            <TextReveal text="SUN RISE" imageSrc={img1} panelColor="bg-[#0A1020]" />

            <TextReveal text="STORM SHADOW" imageSrc={img2} panelColor="bg-[#fff3d6]" />

            <TextReveal text="MOON LIGHT" imageSrc={img3} panelColor="bg-[#ffffff]" />

            <section className="h-screen flex items-center justify-center bg-[#000000] text-white">
                <h2 className="text-6xl font-bold">Scroll Experience</h2>
            </section>
        </main>
    );
};

export default App;
