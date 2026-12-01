'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiPost } from '@/lib/api';
import { MAIN_WEBSITE_URL } from '@/lib/campaigns';
import {
  FUGU_CAMPAIGN_NAME,
  FUGU_ENQUIRY_PHONES,
  FUGU_PACKAGES,
  FUGU_WHATSAPP_NUMBER,
  FuguPackage,
} from '@/lib/fuguPackages';

interface InquiryResponse {
  success: boolean;
  leadId: string;
  message: string;
}

export default function FuguLandingClient({
  initialIndex = 0,
}: {
  initialIndex?: number;
}) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [autoPlay, setAutoPlay] = useState(true);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [groupTier, setGroupTier] = useState<'min10' | 'min20'>('min10');
  const [occupancy, setOccupancy] = useState<'double' | 'single'>('double');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InquiryResponse | null>(null);

  const touchStartX = useRef<number | null>(null);

  const [utm, setUtm] = useState({
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
  });

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    travelers: '1 Person (Join Group)',
    notes: '',
  });

  const pkg: FuguPackage = FUGU_PACKAGES[activeIndex] || FUGU_PACKAGES[0];

  const goToSlide = useCallback((index: number, pauseAuto = true) => {
    const total = FUGU_PACKAGES.length;
    setActiveIndex(((index % total) + total) % total);
    if (pauseAuto) setAutoPlay(false);
  }, []);

  // Gentle auto-slide every 6s until the visitor clicks a package or interacts with the form
  useEffect(() => {
    if (!autoPlay || result || lightboxImage) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FUGU_PACKAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [autoPlay, result, lightboxImage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    setUtm({
      utmSource: params.get('utm_source') || params.get('source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
    });
  }, []);

  const currentRate = (() => {
    const tierPricing = pkg.pricing[groupTier];
    if (!pkg.hasOccupancy) return tierPricing.flatRate || '';
    return occupancy === 'single'
      ? tierPricing.singleOccupancy || ''
      : tierPricing.doubleOccupancy || '';
  })();

  const groupTierLabel = groupTier === 'min20' ? 'Minimum 20 Pax' : 'Minimum 10 Pax';
  const occupancyLabel = pkg.hasOccupancy
    ? occupancy === 'single'
      ? 'Single Occupancy'
      : 'Double Occupancy'
    : 'Transport & Events';

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 45) {
      goToSlide(delta > 0 ? activeIndex + 1 : activeIndex - 1, true);
    }
    touchStartX.current = null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAutoPlay(false);
    setSubmitting(true);
    setError(null);

    try {
      const packageLabel = `${pkg.name} (${pkg.travelMode}) — ${pkg.duration}`;
      const categoryLabel = `${groupTierLabel} • ${occupancyLabel} (${currentRate})`;

      const res = await apiPost<InquiryResponse>('/public/inquiries', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        whatsapp: form.phone.trim(),
        serviceType: 'TOUR',
        destination: `Tamale, Ghana (${pkg.route})`,
        interestedTour: packageLabel,
        category: categoryLabel,
        startDate: pkg.startDateIso,
        endDate: pkg.endDateIso,
        guests: form.travelers,
        budget: currentRate,
        message: form.notes.trim() || `Selected ${packageLabel} | ${categoryLabel}`,
        campaign: FUGU_CAMPAIGN_NAME,
        landingPage: `fugu-${pkg.id}`,
        leadSource: utm.utmSource || 'WEBSITE',
        utmSource: utm.utmSource || undefined,
        utmMedium: utm.utmMedium || undefined,
        utmCampaign: utm.utmCampaign || undefined,
      });
      setResult(res);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not submit your booking request. Please try again or call 020 204 4102.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hello Sunseekers Tours! I just registered for ${FUGU_CAMPAIGN_NAME} — ${pkg.name} (${pkg.travelMode}, ${groupTierLabel}, ${occupancyLabel} - ${currentRate}). Name: ${form.fullName}${result?.leadId ? ` | Ref: SST-${result.leadId.slice(0, 8).toUpperCase()}` : ''}`,
  );

  return (
    <div className="fg-shell">
      {/* 1. Compact Brand Header */}
      <header className="fg-header">
        <div className="fg-header-inner">
          <a
            href={MAIN_WEBSITE_URL}
            className="fg-brand"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img src="/logo.png" alt="Sunseekers Tours" />
            <div>
              <span className="fg-brand-title">Sunseekers Tours</span>
              <span className="fg-brand-sub">Official Tour Partner • Fugu Experience Tamale 2026</span>
            </div>
          </a>

          <div className="fg-header-right">
            <a href={`tel:${FUGU_ENQUIRY_PHONES[0].tel}`} className="fg-call-pill">
              📞 020 204 4102 / 055 839 9101
            </a>
            <a
              href={MAIN_WEBSITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="fg-web-link"
            >
              Website →
            </a>
          </div>
        </div>
      </header>

      {/* 2. Main Single-Stage Conversion Layout */}
      <main className="fg-main">
        <div className="fg-container">
          {/* Compact Campaign Title + Tier Switcher Tabs */}
          <div className="fg-top-strip">
            <div className="fg-title-group">
              <span className="fg-event-pill">✦ FUGU EXPERIENCE TAMALE 2026</span>
              <h1>Choose Your Package &amp; Reserve Your Spot</h1>
            </div>

            <div className="fg-tabs" role="tablist" aria-label="Fugu Experience Packages">
              {FUGU_PACKAGES.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`fg-tab ${isActive ? 'active' : ''}`}
                    style={
                      isActive
                        ? { borderColor: item.accentColor, color: item.accentColor }
                        : undefined
                    }
                    onClick={() => goToSlide(idx, true)}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split Grid: Left = Sliding Package Deck | Right = CRM Lead Form */}
          <div className="fg-grid">
            {/* LEFT: Sliding Package Carousel */}
            <div
              className="fg-slider-panel"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="fg-slider-viewport">
                <div
                  className="fg-slider-track"
                  style={{ transform: `translateX(-${activeIndex * 100}%)` }}
                >
                  {FUGU_PACKAGES.map((slide) => (
                    <div key={slide.id} className="fg-slide">
                      <div className="fg-slide-top">
                        {/* Clickable Official Flyer Preview */}
                        <button
                          type="button"
                          className="fg-flyer-thumb"
                          onClick={() => {
                            setAutoPlay(false);
                            setLightboxImage(slide.flyerImage);
                          }}
                          title="Click to view full official flyer"
                        >
                          <img src={slide.flyerImage} alt={`${slide.name} Official Flyer`} />
                          <span className="fg-flyer-zoom">🔍 View Flyer</span>
                        </button>

                        {/* Package Headline & Meta */}
                        <div className="fg-slide-meta">
                          <span
                            className="fg-mode-badge"
                            style={{
                              background: slide.badgeBg,
                              color: slide.accentColor,
                              borderColor: `${slide.accentColor}55`,
                            }}
                          >
                            {slide.travelMode} • {slide.duration}
                          </span>
                          <h2 style={{ color: slide.accentColor }}>{slide.name}</h2>
                          <div className="fg-meta-chips">
                            <span>📅 {slide.dates}</span>
                            <span>📍 {slide.route}</span>
                          </div>

                          <div className="fg-inclusions">
                            <div className="fg-inclusions-title">Package Inclusions</div>
                            <ul>
                              {slide.inclusions.map((inc) => (
                                <li key={inc}>
                                  <span className="fg-dot" style={{ background: slide.accentColor }} />
                                  <span>{inc}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      {/* Exact Flyer Pricing Strip */}
                      <div className="fg-pricing-row">
                        <div
                          className={`fg-price-box ${groupTier === 'min10' && slide.id === pkg.id ? 'selected' : ''}`}
                          onClick={() => {
                            setAutoPlay(false);
                            setGroupTier('min10');
                          }}
                        >
                          <div className="fg-price-head">MINIMUM 10 PAX</div>
                          {slide.hasOccupancy ? (
                            <div className="fg-price-lines">
                              <div>
                                <span>Double Occupancy</span>
                                <strong style={{ color: slide.accentColor }}>
                                  {slide.pricing.min10.doubleOccupancy}
                                </strong>
                              </div>
                              <div>
                                <span>Single Occupancy</span>
                                <strong style={{ color: slide.accentColor }}>
                                  {slide.pricing.min10.singleOccupancy}
                                </strong>
                              </div>
                            </div>
                          ) : (
                            <div className="fg-price-flat" style={{ color: slide.accentColor }}>
                              {slide.pricing.min10.flatRate}
                            </div>
                          )}
                        </div>

                        <div
                          className={`fg-price-box ${groupTier === 'min20' && slide.id === pkg.id ? 'selected' : ''}`}
                          onClick={() => {
                            setAutoPlay(false);
                            setGroupTier('min20');
                          }}
                        >
                          <div className="fg-price-head">MINIMUM 20 PAX</div>
                          {slide.hasOccupancy ? (
                            <div className="fg-price-lines">
                              <div>
                                <span>Double Occupancy</span>
                                <strong style={{ color: slide.accentColor }}>
                                  {slide.pricing.min20.doubleOccupancy}
                                </strong>
                              </div>
                              <div>
                                <span>Single Occupancy</span>
                                <strong style={{ color: slide.accentColor }}>
                                  {slide.pricing.min20.singleOccupancy}
                                </strong>
                              </div>
                            </div>
                          ) : (
                            <div className="fg-price-flat" style={{ color: slide.accentColor }}>
                              {slide.pricing.min20.flatRate}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Slider Navigation Controls */}
              <div className="fg-slider-controls">
                <button
                  type="button"
                  className="fg-nav-btn"
                  onClick={() => goToSlide(activeIndex - 1, true)}
                  aria-label="Previous package"
                >
                  ← Prev
                </button>

                <div className="fg-dots">
                  {FUGU_PACKAGES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`fg-dot-btn ${idx === activeIndex ? 'active' : ''}`}
                      onClick={() => goToSlide(idx, true)}
                      aria-label={`View ${item.name}`}
                      style={idx === activeIndex ? { background: item.accentColor } : undefined}
                    />
                  ))}
                  <span className="fg-counter">
                    {activeIndex + 1} / {FUGU_PACKAGES.length}
                  </span>
                </div>

                <button
                  type="button"
                  className="fg-nav-btn"
                  onClick={() => goToSlide(activeIndex + 1, true)}
                  aria-label="Next package"
                >
                  Next →
                </button>
              </div>
            </div>

            {/* RIGHT: Direct CRM Lead Capture Form */}
            <aside className="fg-form-card">
              {result ? (
                <div className="fg-success">
                  <div className="fg-success-check">✓</div>
                  <h3>Reservation Request Sent!</h3>
                  <p>
                    Thank you, <strong>{form.fullName}</strong>. Your interest in the{' '}
                    <strong>{pkg.name}</strong> ({currentRate}) is now live in Sunseekers CRM. Our
                    tour desk will contact you shortly.
                  </p>
                  {result.leadId && (
                    <div className="fg-ref">
                      CRM Ref: SST-{result.leadId.slice(0, 8).toUpperCase()}
                    </div>
                  )}
                  <a
                    href={`https://wa.me/${FUGU_WHATSAPP_NUMBER}?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fg-wa-btn"
                  >
                    💬 Chat on WhatsApp (055 839 9101)
                  </a>
                  <button
                    type="button"
                    className="fg-reset-btn"
                    onClick={() => {
                      setResult(null);
                      setForm({
                        fullName: '',
                        email: '',
                        phone: '',
                        travelers: '1 Person (Join Group)',
                        notes: '',
                      });
                    }}
                  >
                    Register Another Traveler
                  </button>
                </div>
              ) : (
                <>
                  <div className="fg-form-head">
                    <span className="fg-form-pill">Direct CRM Registration</span>
                    <h3>Book the {pkg.name}</h3>
                    <div className="fg-selected-rate">
                      <span>
                        {pkg.travelMode} • {groupTierLabel}
                        {pkg.hasOccupancy ? ` • ${occupancyLabel}` : ''}
                      </span>
                      <strong>{currentRate}</strong>
                    </div>
                  </div>

                  {error && <div className="fg-error">{error}</div>}

                  <form
                    onSubmit={handleSubmit}
                    onFocus={() => setAutoPlay(false)}
                    className="fg-form"
                  >
                    <div className="fg-field">
                      <label htmlFor="fg-pkg">Package Tier</label>
                      <select
                        id="fg-pkg"
                        value={activeIndex}
                        onChange={(e) => goToSlide(Number(e.target.value), true)}
                      >
                        {FUGU_PACKAGES.map((item, idx) => (
                          <option key={item.id} value={idx}>
                            {item.name} ({item.travelMode} • {item.duration})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="fg-row-2">
                      <div className="fg-field">
                        <label htmlFor="fg-group">Group Rate</label>
                        <select
                          id="fg-group"
                          value={groupTier}
                          onChange={(e) =>
                            setGroupTier(e.target.value as 'min10' | 'min20')
                          }
                        >
                          <option value="min10">Minimum 10 Pax</option>
                          <option value="min20">Minimum 20 Pax</option>
                        </select>
                      </div>

                      {pkg.hasOccupancy ? (
                        <div className="fg-field">
                          <label htmlFor="fg-occ">Occupancy</label>
                          <select
                            id="fg-occ"
                            value={occupancy}
                            onChange={(e) =>
                              setOccupancy(e.target.value as 'double' | 'single')
                            }
                          >
                            <option value="double">Double Occupancy</option>
                            <option value="single">Single Occupancy</option>
                          </select>
                        </div>
                      ) : (
                        <div className="fg-field">
                          <label htmlFor="fg-pax-copper">Travelers</label>
                          <input
                            id="fg-pax-copper"
                            type="text"
                            value={form.travelers}
                            onChange={(e) =>
                              setForm({ ...form, travelers: e.target.value })
                            }
                            placeholder="e.g. 2 or 10 Pax"
                          />
                        </div>
                      )}
                    </div>

                    <div className="fg-field">
                      <label htmlFor="fg-name">Full Name *</label>
                      <input
                        id="fg-name"
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      />
                    </div>

                    <div className="fg-row-2">
                      <div className="fg-field">
                        <label htmlFor="fg-phone">Phone / WhatsApp *</label>
                        <input
                          id="fg-phone"
                          type="tel"
                          required
                          placeholder="020 / 055 / +233..."
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        />
                      </div>

                      <div className="fg-field">
                        <label htmlFor="fg-email">Email Address *</label>
                        <input
                          id="fg-email"
                          type="email"
                          required
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                      </div>
                    </div>

                    {pkg.hasOccupancy && (
                      <div className="fg-field">
                        <label htmlFor="fg-pax">Number of Travelers</label>
                        <select
                          id="fg-pax"
                          value={form.travelers}
                          onChange={(e) => setForm({ ...form, travelers: e.target.value })}
                        >
                          <option value="1 Person (Join Group)">1 Person (Join Group)</option>
                          <option value="2 People">2 People</option>
                          <option value="3–9 People">3–9 People</option>
                          <option value="10–19 Pax Group">10–19 Pax Group</option>
                          <option value="20+ Pax Group">20+ Pax Group</option>
                        </select>
                      </div>
                    )}

                    <div className="fg-field">
                      <label htmlFor="fg-notes">Notes (Optional)</label>
                      <input
                        id="fg-notes"
                        type="text"
                        placeholder="Corporate group, special request, or question..."
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      />
                    </div>

                    <button type="submit" disabled={submitting} className="fg-submit">
                      {submitting ? 'Submitting to Sunseekers CRM...' : 'Reserve My Spot Now →'}
                    </button>
                  </form>
                </>
              )}
            </aside>
          </div>
        </div>
      </main>

      {/* 3. Minimal Enquiries Footer */}
      <footer className="fg-footer">
        <div className="fg-footer-inner">
          <span>
            <strong>For More Enquiries:</strong>{' '}
            {FUGU_ENQUIRY_PHONES.map((p, idx) => (
              <span key={p.display}>
                {idx > 0 ? ' / ' : ''}
                <a href={`tel:${p.tel}`}>{p.display}</a>
              </span>
            ))}
          </span>
          <a href={MAIN_WEBSITE_URL} target="_blank" rel="noopener noreferrer">
            Visit Sunseekers Tours Website →
          </a>
        </div>
      </footer>

      {/* Full-Size Official Flyer Lightbox */}
      {lightboxImage && (
        <div
          className="fg-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <div className="fg-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="fg-lightbox-close"
              onClick={() => setLightboxImage(null)}
              aria-label="Close flyer preview"
            >
              ✕
            </button>
            <img src={lightboxImage} alt="Official Fugu Experience Flyer" />
          </div>
        </div>
      )}
    </div>
  );
}
