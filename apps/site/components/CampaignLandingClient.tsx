'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiPost } from '@/lib/api';
import {
  CAMPAIGN_OFFERS,
  CampaignOffer,
  MAIN_WEBSITE_URL,
} from '@/lib/campaigns';

interface InquiryResponse {
  success: boolean;
  leadId: string;
  message: string;
}

export default function CampaignLandingClient({
  offer,
}: {
  offer: CampaignOffer;
}) {
  const [selectedTier, setSelectedTier] = useState(
    offer.tiers[0]?.label || offer.campaignName,
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InquiryResponse | null>(null);

  const [utm, setUtm] = useState({
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
  });

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    travelDate: '',
    guests: '2 Travelers',
    budget: '',
    message: '',
  });

  useEffect(() => {
    setSelectedTier(offer.tiers[0]?.label || offer.campaignName);
  }, [offer.slug, offer.campaignName, offer.tiers]);

  const [isOfferHost, setIsOfferHost] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOfferHost(
      /^(sunseekers-offer|sunseekers-leads|offer\.|offers\.|go\.|promo\.|landing\.|book\.)/i.test(
        window.location.hostname,
      ),
    );
    const params = new URLSearchParams(window.location.search);
    setUtm({
      utmSource: params.get('utm_source') || params.get('source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
    });
  }, []);

  const scrollToForm = (tierLabel?: string) => {
    if (tierLabel) setSelectedTier(tierLabel);
    const el = document.getElementById('lead-capture-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await apiPost<InquiryResponse>('/public/inquiries', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        whatsapp: form.phone.trim(),
        serviceType: offer.serviceType,
        destination: offer.destination,
        interestedTour: selectedTier,
        category: selectedTier,
        startDate: form.travelDate || undefined,
        guests: form.guests,
        budget: form.budget || undefined,
        message: form.message.trim() || undefined,
        campaign: offer.campaignName,
        landingPage: offer.slug,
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
          : 'Could not submit your inquiry right now. Please try again or call us directly.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hello Sunseekers Tours! I just requested a quote for "${offer.campaignName}" (${selectedTier}). Name: ${form.fullName}${result?.leadId ? ` | Ref: ${result.leadId.slice(0, 8).toUpperCase()}` : ''}`,
  );

  return (
    <>
      {/* 1. Distraction-Free Top Bar */}
      <header className="lp-topbar">
        <div className="lp-topbar-inner">
          <a href={MAIN_WEBSITE_URL} className="lp-brand-link" rel="noopener noreferrer">
            <img src="/logo.png" alt="Sunseekers Tours" />
            <div className="lp-brand-text">
              <span className="lp-brand-name">Sunseekers Tours</span>
              <span className="lp-brand-sub">Official Campaign Desk</span>
            </div>
          </a>

          <div className="lp-topbar-actions">
            <span className="lp-trust-chip">★ 33+ Years Trusted in Ghana</span>
            <a href="tel:+233244311267" className="lp-phone-link">
              📞 +233 244 311 267
            </a>
            <a
              href={MAIN_WEBSITE_URL}
              className="lp-site-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Full Website →
            </a>
          </div>
        </div>
      </header>

      {/* 2. Split Conversion Hero + Sticky CRM Lead Form */}
      <section className="lp-hero">
        <div
          className="lp-hero-bg"
          style={{ backgroundImage: `url(${offer.heroImage})` }}
        />
        <div className="lp-hero-overlay" />

        <div className="lp-hero-grid">
          {/* Left: Campaign Offer Pitch */}
          <div>
            <div className="lp-badge">✦ {offer.badge}</div>
            <h1>{offer.title}</h1>
            <p className="lp-hero-subtitle">{offer.subtitle}</p>

            <div className="lp-offer-strip">
              <span className="lp-offer-price">{offer.startingPrice}</span>
              <span className="lp-offer-meta">• {offer.durationLabel}</span>
              <span className="lp-offer-meta">• {offer.offerTag}</span>
            </div>

            <ul className="lp-highlights">
              {offer.highlights.map((item, idx) => (
                <li key={idx}>
                  <span className="lp-check">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="lp-stats-row">
              <div className="lp-stat-box">
                <strong>33+ Yrs</strong>
                <span>Licensed Tour Operator</span>
              </div>
              <div className="lp-stat-box">
                <strong>16 Regions</strong>
                <span>Ghana + Global Trips</span>
              </div>
              <div className="lp-stat-box">
                <strong>24/7</strong>
                <span>Accra Concierge Desk</span>
              </div>
            </div>
          </div>

          {/* Right: Direct CRM Lead Capture Form */}
          <div id="lead-capture-form" className="lp-form-card">
            {result ? (
              <div className="lp-success-box">
                <div className="lp-success-icon">✓</div>
                <h3>Your Offer Quote Request is Confirmed!</h3>
                <p>
                  Thank you, <strong>{form.fullName}</strong>. Your request for{' '}
                  <strong>{selectedTier}</strong> has been logged directly in Sunseekers CRM and
                  assigned to a senior travel specialist.
                </p>
                {result.leadId && (
                  <div className="lp-ref-pill">
                    CRM Ref: SST-{result.leadId.slice(0, 8).toUpperCase()}
                  </div>
                )}

                <a
                  href={`https://wa.me/233244311267?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lp-whatsapp-btn"
                >
                  💬 Fast-Track on WhatsApp Now
                </a>

                <a
                  href={offer.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lp-secondary-btn"
                  style={{ marginBottom: '8px' }}
                >
                  Explore More on Sunseekers Website →
                </a>

                <button
                  type="button"
                  className="lp-secondary-btn"
                  onClick={() => {
                    setResult(null);
                    setForm({
                      fullName: '',
                      email: '',
                      phone: '',
                      travelDate: '',
                      guests: '2 Travelers',
                      budget: '',
                      message: '',
                    });
                  }}
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <>
                <div className="lp-form-header">
                  <span className="lp-form-eyebrow">Direct CRM Quote Desk</span>
                  <h2>Claim Your Personalized Quote</h2>
                  <p>{offer.urgencyText}</p>
                </div>

                {error && <div className="lp-error-box">{error}</div>}

                <form onSubmit={handleSubmit} className="lp-form">
                  <div className="lp-field">
                    <label htmlFor="lp-name">Full Name *</label>
                    <input
                      id="lp-name"
                      type="text"
                      required
                      placeholder="e.g. Kwame Mensah"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    />
                  </div>

                  <div className="lp-form-row">
                    <div className="lp-field">
                      <label htmlFor="lp-email">Email Address *</label>
                      <input
                        id="lp-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                    <div className="lp-field">
                      <label htmlFor="lp-phone">Phone / WhatsApp *</label>
                      <input
                        id="lp-phone"
                        type="tel"
                        required
                        placeholder="+233 / +1 / +44 ..."
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="lp-field">
                    <label htmlFor="lp-tier">Select Package Option</label>
                    <select
                      id="lp-tier"
                      value={selectedTier}
                      onChange={(e) => setSelectedTier(e.target.value)}
                    >
                      {offer.tiers.map((t) => (
                        <option key={t.label} value={t.label}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lp-form-row">
                    <div className="lp-field">
                      <label htmlFor="lp-date">Preferred Travel Date</label>
                      <input
                        id="lp-date"
                        type="date"
                        value={form.travelDate}
                        onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
                      />
                    </div>
                    <div className="lp-field">
                      <label htmlFor="lp-guests">Group Size</label>
                      <select
                        id="lp-guests"
                        value={form.guests}
                        onChange={(e) => setForm({ ...form, guests: e.target.value })}
                      >
                        <option value="1 Traveler (Solo)">1 Traveler (Solo)</option>
                        <option value="2 Travelers">2 Travelers (Couple / Duo)</option>
                        <option value="3–5 Travelers">3–5 Travelers (Family / Friends)</option>
                        <option value="6–15 Travelers">6–15 Travelers (Private Group)</option>
                        <option value="16+ Travelers">16+ Travelers (Delegation / Corp)</option>
                      </select>
                    </div>
                  </div>

                  <div className="lp-field">
                    <label htmlFor="lp-notes">Special Requests or Questions (Optional)</label>
                    <textarea
                      id="lp-notes"
                      rows={2}
                      placeholder="Need flights included, hotel upgrade, visa letter, or custom dates?"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="lp-submit-btn"
                  >
                    {submitting ? 'Sending to Sunseekers Desk...' : 'Get My Free Custom Quote →'}
                  </button>

                  <p className="lp-form-footnote">
                    🔒 No payment required now. Instant confirmation &amp; direct reply via Email &amp; WhatsApp.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 3. Package Options Selector */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <div className="lp-section-eyebrow">Choose Your Tier</div>
            <h2>Tailored Options for {offer.campaignName}</h2>
            <p>Click any package below to pre-select it in the quote form above.</p>
          </div>

          <div className="lp-tiers-grid">
            {offer.tiers.map((tier) => {
              const isSelected = selectedTier === tier.label;
              return (
                <button
                  type="button"
                  key={tier.label}
                  className={`lp-tier-card ${isSelected ? 'active' : ''}`}
                  onClick={() => scrollToForm(tier.label)}
                >
                  <div>
                    <span className="lp-tier-duration">{tier.duration}</span>
                    <h3>{tier.label}</h3>
                    <div className="lp-tier-price">{tier.priceHint}</div>
                    <p className="lp-tier-summary">{tier.summary}</p>
                  </div>
                  <span className="lp-tier-cta">
                    {isSelected ? '✓ Selected — Complete Form Above' : 'Select This Package →'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. What's Included */}
      <section className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <div className="lp-section-eyebrow">Why Book With Sunseekers</div>
            <h2>Everything Handled End-to-End</h2>
            <p>
              Headquartered at 9 Farrar Avenue, Accra — operating our own fleet and licensed tour guides for over three decades.
            </p>
          </div>

          <div className="lp-inclusions-grid">
            {offer.inclusions.map((inc, i) => (
              <div key={inc.title} className="lp-inclusion-card">
                <div className="lp-inclusion-num">0{i + 1}</div>
                <h3>{inc.title}</h3>
                <p>{inc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Other Active Campaign Offers */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <div className="lp-section-eyebrow">More Featured Campaigns</div>
            <h2>Explore Other Active Offers</h2>
            <p>Looking for a different experience? Switch campaigns below or visit our full website.</p>
          </div>

          <div className="lp-offers-grid">
            {CAMPAIGN_OFFERS.map((item) => {
              const isCurrent = item.slug === offer.slug;
              return (
                <Link
                  key={item.slug}
                  href={isOfferHost ? `/${item.slug}` : `/campaign/${item.slug}`}
                  className={`lp-offer-card ${isCurrent ? 'current' : ''}`}
                >
                  <div
                    className="lp-offer-card-img"
                    style={{ backgroundImage: `url(${item.heroImage})` }}
                  />
                  <div className="lp-offer-card-body">
                    <div>
                      <div className="lp-offer-card-badge">{item.durationLabel}</div>
                      <h3>{item.campaignName}</h3>
                    </div>
                    <span className="lp-offer-card-link">
                      {isCurrent ? 'Viewing This Offer' : 'View Offer →'}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <div className="lp-section-eyebrow">Questions Answered</div>
            <h2>Frequently Asked Questions</h2>
          </div>

          <div className="lp-faq-list">
            {offer.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="lp-faq-item">
                  <button
                    type="button"
                    className="lp-faq-btn"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{faq.q}</span>
                    <span>{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && <div className="lp-faq-answer">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Minimal Conversion Footer */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <div>
            <strong>Sunseekers Tours Ltd.</strong> • Opp. Trust Towers, 9 Farrar Ave, Accra, Ghana • +233 302 227 084 / +233 244 311 267
          </div>
          <div className="lp-footer-links">
            <a href={MAIN_WEBSITE_URL} target="_blank" rel="noopener noreferrer">
              Main Website
            </a>
            <a href={`${MAIN_WEBSITE_URL}/tours`} target="_blank" rel="noopener noreferrer">
              All Tours
            </a>
            <a href="https://wa.me/233244311267" target="_blank" rel="noopener noreferrer">
              WhatsApp Desk
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
