"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ProjectsSection from "@/components/ProjectsSection";
import PackagesSection from "@/components/PackagesSection";
import ContactSection from "@/components/ContactSection";
import EntryPopup from "@/components/EntryPopup";


import Footer from "@/components/Footer";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  useEffect(() => {
    // Check hash for scrolling
    requestAnimationFrame(() => {
      if (window.location.hash) {
        const id = window.location.hash.substring(1);
        const el = document.getElementById(id);
        if (el) {
          window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
          return;
        }
      }
      const savedY = sessionStorage.getItem("home_scroll_y");
      if (savedY) {
        window.scrollTo(0, parseInt(savedY, 10));
      } else {
        window.scrollTo(0, 0);
      }
    });
  }, []);

  useEffect(() => {
    let timeout;
    const onScroll = () => {
      if (timeout) return;
      timeout = setTimeout(() => {
        sessionStorage.setItem("home_scroll_y", String(window.scrollY));
        timeout = null;
      }, 500); // Throttle disk writes to every 500ms
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  return (
    <main style={{ width: "100%", position: "relative", maxWidth: "100vw", background: "#060a12" }}>
      <Navbar visible={true} />
      <HeroSection visible={true} />

      {/* Sections below hero with seamless mobile background */}
      <div className="sections-wrapper">
        <style>{`
          .sections-wrapper {
            position: relative;
            z-index: 1;
            width: 100%;
            background-color: #060a12;
            background-image: linear-gradient(rgba(5, 8, 14, 0.95), rgba(5, 8, 14, 0.95)), url('/images/page-bg.webp');
            background-size: cover;
            background-position: center top;
            background-repeat: no-repeat;
            background-attachment: fixed;
          }
          @media (max-width: 768px) {
            .sections-wrapper {
              background-attachment: scroll !important;
            }
          }
        `}</style>
        <AboutSection visible={true} />
        <ProjectsSection visible={true} />
        <PackagesSection visible={true} />
        <ContactSection visible={true} />
        <Footer />
      </div>

      <EntryPopup />
    </main>
  );
}
