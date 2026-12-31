"use client";

import Link from 'next/link';
import Navbar from '../../components/Navbar';
import MenuCardsGallery from '../../components/MenuCardsGallery';
import MenuDishesSection from '../../components/MenuDishesSection';

export default function DigitalMenu() {
  return (
    <main className="menu-page">
      <Navbar />

      <div className="menu-header">
        <div className="container center fade-in">
          <span className="section-subtitle">Build Your Feast</span>
          <h1 className="page-title">Digital Menu</h1>
          <div className="gold-divider" style={{ margin: '0 auto 20px' }}></div>
          <p className="page-desc">
            Explore our complete printed wedding &amp; celebration menu cards along with signature culinary dishes.
          </p>

          <div className="menu-jump-links">
            <a href="#menu-cards" className="jump-pill active-pill">
              Menu Cards
            </a>
            <a href="#signature-dishes" className="jump-pill">
              Signature Dishes
            </a>
          </div>
        </div>
      </div>

      {/* SECTION 1: OFFICIAL MENU CARDS */}
      <section id="menu-cards" className="menu-section menu-cards-section">
        <div className="container">
          <div className="section-heading-box text-center fade-in">
            <span className="section-badge">OUR MENU CARDS</span>
            <h2 className="section-heading">Official Wedding &amp; Feast Menus</h2>
            <div className="gold-divider" style={{ margin: '0 auto 18px' }}></div>
            <p className="section-subtitle-text">
              Tap any menu card below to view all dishes in full screen.
            </p>
          </div>

          <MenuCardsGallery />
        </div>
      </section>

      {/* SECTION 2: SIGNATURE DISHES */}
      <section id="signature-dishes" className="menu-section bg-texture">
        <div className="container">
          <div className="section-heading-box text-center fade-in">
            <span className="section-badge">CHEF HIGHLIGHTS</span>
            <h2 className="section-heading">Signature Dishes</h2>
            <div className="gold-divider" style={{ margin: '0 auto 18px' }}></div>
            <p className="section-subtitle-text">
              Browse individual dishes by meal time or specialty category.
            </p>
          </div>

          <MenuDishesSection />

          <div className="menu-cta text-center fade-in" style={{ animationDelay: '0.3s' }}>
            <h3 className="cta-heading">Ready to plan your menu?</h3>
            <Link href="/plan" className="btn-primary">
              Request a Quote
            </Link>
          </div>
        </div>
      </section>

      <style jsx>{`
        .menu-page {
          background-color: transparent;
          min-height: 100vh;
        }

        .menu-header {
          padding: 170px 20px 65px;
          background: linear-gradient(180deg, var(--bg-deep) 0%, var(--bg-primary) 100%);
          text-align: center;
          border-bottom: 1px solid rgba(194, 155, 87, 0.14);
        }

        .page-title {
          font-family: var(--font-serif);
          font-size: clamp(2.8rem, 5vw, 4.4rem);
          color: var(--warm-ivory);
          margin-bottom: 18px;
          letter-spacing: -0.02em;
        }

        .page-desc {
          font-size: 1.1rem;
          max-width: 640px;
          margin: 0 auto 28px;
          color: var(--warm-ivory-dim);
          line-height: 1.6;
        }

        .menu-jump-links {
          display: flex;
          justify-content: center;
          gap: 14px;
          flex-wrap: wrap;
        }

        .jump-pill {
          display: inline-block;
          padding: 10px 24px;
          border-radius: 999px;
          border: 1px solid rgba(212, 175, 55, 0.4);
          color: var(--accent-gold-light);
          font-size: 0.84rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          text-decoration: none;
          transition: all 0.25s ease;
        }

        .jump-pill:hover,
        .jump-pill.active-pill {
          background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-gold-dark) 100%);
          color: var(--bg-deep);
          border-color: var(--accent-gold-light);
          font-weight: 700;
        }

        .menu-section {
          padding: 75px 0;
        }

        .menu-cards-section {
          border-bottom: 1px solid rgba(212, 175, 55, 0.12);
          background: radial-gradient(circle at 50% 15%, rgba(92, 47, 130, 0.14) 0%, transparent 70%);
        }

        .section-heading-box {
          margin-bottom: 36px;
        }

        .section-badge {
          display: inline-block;
          font-family: var(--font-sans);
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          color: var(--accent-gold);
          margin-bottom: 10px;
          padding: 4px 16px;
          background: rgba(212, 175, 55, 0.1);
          border-radius: 20px;
          border: 1px solid rgba(212, 175, 55, 0.25);
        }

        .section-heading {
          font-family: var(--font-serif);
          font-size: clamp(2rem, 4vw, 3rem);
          color: var(--warm-ivory);
          margin-bottom: 14px;
        }

        .section-subtitle-text {
          color: var(--warm-ivory-dim);
          font-size: 1.05rem;
          max-width: 620px;
          margin: 0 auto;
        }

        .gold-divider {
          height: 2px;
          width: 70px;
          background: linear-gradient(90deg, transparent, var(--accent-gold), transparent);
        }

        .menu-cta {
          margin-top: 80px;
          padding-top: 60px;
          border-top: 1px solid rgba(194, 155, 87, 0.15);
        }

        .cta-heading {
          font-family: var(--font-serif);
          font-size: 2rem;
          color: var(--accent-gold);
          margin-bottom: 26px;
        }
      `}</style>
    </main>
  );
}
