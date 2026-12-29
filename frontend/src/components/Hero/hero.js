import { useEffect, useRef, useState } from "react";
import { ArrowRight, MoveDown } from "lucide-react";
import "./hero.css";

const heroFeatures = [
  { number: "01", title: "Mining & Earthwork", description: "Industrial operations" },
  { number: "02", title: "Coal & Mineral Logistics", description: "Bulk supply & transportation" },
  { number: "03", title: "Industrial Products", description: "Parts & lubricants" },
];

/* Festive look from 15 Dec 2026 to 5 Jan 2027, then switches off by itself */
function getSeason(now = new Date()) {
  if (now < new Date(2026, 11, 15) || now >= new Date(2027, 0, 6)) return null;
  if (now < new Date(2026, 11, 26)) return "Merry Christmas from Samarveer";
  if (now < new Date(2027, 0, 1)) return "Season's greetings. Welcome 2027";
  return "Happy New Year 2027 from Samarveer";
}

function Hero() {
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);
  const greeting = getSeason();

  useEffect(() => {
    const video = videoRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Keep the still image for reduced motion or data saver
    if (!video || reduceMotion || navigator.connection?.saveData) return;

    let observer;

    const start = () => {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          if (!video.getAttribute("src")) video.src = "/images/Minebg.mp4";
          video.play().catch(() => {}); // the poster stays if autoplay is blocked
        } else {
          video.pause(); // stop decoding when off screen
        }
      });
      observer.observe(video);
    };

    // Load the video only after the rest of the page has loaded
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.removeEventListener("load", start);
      observer?.disconnect();
    };
  }, []);

  return (
    <section className={`hero ${greeting ? "hero-festive" : ""}`} id="home">
      {/* Background video */}
      <video
        ref={videoRef}
        className={`hero-video ${videoReady ? "hero-video-ready" : ""}`}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlaying={() => setVideoReady(true)}
      />

      {/* Dark overlay for readable text */}
      <div className="hero-overlay" />

      <div className="hero-container">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span className="hero-eyebrow-line" />
            <span>{greeting ?? "INDUSTRIAL SOLUTIONS & RESOURCE MANAGEMENT"}</span>
          </div>

          <h1 className="hero-title">
            Complete Solutions for
            <br />
            <span>Coal Mining, Logistics & Mineral Transportation</span>
          </h1>

          <p className="hero-description">
            Integrated mining, overburden removal, coal supply,
            heavy equipment, bulk material transportation, diesel and
            automotive product solutions for industrial operations.
          </p>

          <div className="hero-actions">
            <a href="/services" className="hero-button hero-button-primary">
              Explore Our Services
              <ArrowRight size={18} />
            </a>

            <a href="#contact" className="hero-button hero-button-secondary">
              Contact Our Team
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="hero-trust">
            <span className="hero-trust-dot" />
            <span>Reliable Partnerships. Dependable Solutions.</span>
          </div>
        </div>

        <div className="hero-bottom">
          <div className="hero-features">
            {heroFeatures.map((feature) => (
              <div className="hero-feature" key={feature.number}>
                <span className="hero-feature-number">{feature.number}</span>

                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          <a href="#about" className="hero-scroll">
            <span>DISCOVER SAMARVEER</span>
            <MoveDown size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}

export default Hero;