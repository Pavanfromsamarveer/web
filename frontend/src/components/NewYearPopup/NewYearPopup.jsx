
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { newYearPopupData as data } from "./data";
import Fireworks from "./Fireworks";
import "./NewYearPopup.css";

// Live New Year countdown
const NewYearCountdown = ({ config }) => {
  const calculateTime = useCallback(() => {
    const difference =
      new Date(config.targetDate).getTime() - Date.now();

    if (difference <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        completed: true,
      };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      completed: false,
    };
  }, [config.targetDate]);

  const [time, setTime] = useState(calculateTime);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(calculateTime());
    }, 1000);

    return () => clearInterval(timer);
  }, [calculateTime]);

  if (time.completed) {
    return (
      <div className="ny-countdown-complete">
        {config.completedMessage}
      </div>
    );
  }

  const units = [
    { label: "DAYS", value: time.days },
    { label: "HOURS", value: time.hours },
    { label: "MINUTES", value: time.minutes },
    { label: "SECONDS", value: time.seconds },
  ];

  return (
    <div className="ny-countdown">
      <p className="ny-countdown-title">{config.title}</p>

      <div className="ny-countdown-grid">
        {units.map((unit) => (
          <div className="ny-countdown-card" key={unit.label}>
            <span className="ny-countdown-number">
              {String(unit.value).padStart(2, "0")}
            </span>

            <span className="ny-countdown-label">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const NewYearPopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showWish, setShowWish] = useState(true);

  const closeRef = useRef(null);

  const closePopup = () => setIsVisible(false);

  // Control popup visibility
  useEffect(() => {
    if (!data.enabled) return;

    if (
      data.showOnHomepageOnly &&
      window.location.pathname !== "/"
    ) {
      return;
    }

    const now = new Date();

    if (
      now < new Date(data.startDate) ||
      now >= new Date(data.endDate)
    ) {
      return;
    }

    const today = new Date().toLocaleDateString("en-CA");

    try {
      if (
        data.showOncePerDay &&
        localStorage.getItem(data.storageKey) === today
      ) {
        return;
      }
    } catch (error) {
      console.warn(
        "New Year popup: Local Storage unavailable",
        error
      );
    }

    const timer = setTimeout(() => {
      setIsVisible(true);

      try {
        if (data.showOncePerDay) {
          localStorage.setItem(data.storageKey, today);
        }
      } catch (error) {
        console.warn(
          "New Year popup: Unable to save display status",
          error
        );
      }
    }, data.displayDelay);

    return () => clearTimeout(timer);
  }, []);

  // Full-screen wish first, then show the popup card
  useEffect(() => {
    if (!isVisible) return;

    const timer = setTimeout(() => {
      setShowWish(false);
    }, 3500);

    return () => clearTimeout(timer);
  }, [isVisible]);

  // Escape key and background scroll handling
  useEffect(() => {
    if (!isVisible) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closePopup();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    closeRef.current?.focus({ preventScroll: true });

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isVisible, showWish]);

  if (!isVisible) return null;

  // Render on body to prevent navbar or parent stacking issues
  return createPortal(
    <div
      className="ny-overlay"
      onMouseDown={(e) =>
        e.target === e.currentTarget && closePopup()
      }
    >
      <Fireworks />

      {showWish ? (
        <div
          className="ny-wish"
          role="status"
          onClick={() => setShowWish(false)}
        >
          <p className="ny-wish-title">{data.greeting}</p>

          <p className="ny-wish-year">{data.year}</p>

          <p className="ny-wish-message">{data.message}</p>

          <p className="ny-wish-from">
            {data.footer},
            <br />
            {data.companyName}
          </p>
        </div>
      ) : (
        <div
          className="ny-wrap"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ny-heading"
        >
          {/* Close button */}
          <button
            ref={closeRef}
            className="ny-close"
            onClick={closePopup}
            aria-label="Close New Year popup"
          >
            &times;
          </button>

          <section className="ny-modal">
            {/* Left celebration section */}
            <div className="ny-left">
              <div className="ny-eyebrow">
                <span className="ny-live-dot" />
                {data.eyebrow}
              </div>

              <div className="ny-main-title">
                {data.greeting}
              </div>

              <h1 id="ny-heading" className="ny-year">
                {data.year}
              </h1>

              <div className="ny-gold-line" />

              <h2 className="ny-headline">
                {data.headline}
              </h2>

              <p className="ny-message">
                {data.message}
              </p>

              {/* Live countdown */}
              {data.countdown?.enabled && (
                <NewYearCountdown config={data.countdown} />
              )}

              <div className="ny-left-footer">
                <span>✦</span>
                {data.footer}
                <span>✦</span>
              </div>
            </div>

            {/* Right company branding section */}
            <div className="ny-right">
              <div className="ny-logo-frame">
                <img
                  src={data.logo}
                  alt={data.companyName}
                  className="ny-logo"
                />
              </div>

              <div className="ny-brand-name">
                {data.companyName}
              </div>

              <div className="ny-brand-divider" />

              <p className="ny-wish-text">
                {data.closingMessage}
              </p>

              <p className="ny-brand-message">
                Thank you for being a part of our journey.
                We look forward to growing together.
              </p>

              <button
                className="ny-button"
                onClick={closePopup}
              >
                {data.buttonText}
                <span aria-hidden="true"> →</span>
              </button>

              <div className="ny-small-footer">
                {data.companyName}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>,
    document.body
  );
};

export default NewYearPopup;
