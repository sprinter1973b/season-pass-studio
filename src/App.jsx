import { useId, useRef, useState } from 'react';
import './styles.css';
import { submitLead } from './supabase';

const SOURCE_LABELS = {
  hero: 'Hero',
  demo: 'Demo Moment',
  final: 'Final CTA',
  pricing: 'Pricing',
};

const SUCCESS_MESSAGE = "You're in. You'll get one email asking for three numbers — your slowest daypart, average check, and food cost — so your teardown is ready the week early access opens.";
const DUPLICATE_MESSAGE = "You're already on the list.";
const SAVE_ERROR_MESSAGE = "We couldn't save that just now. Please try again.";

const emailFieldStyle = {
  padding: '14px 28px',
  borderRadius: '6px',
  border: '1px solid var(--border)',
  fontFamily: 'Inter, sans-serif',
};

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function useSignup(source, tier = 'General') {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const lock = useRef(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (lock.current) return;

    const formData = new FormData(event.currentTarget);
    if (String(formData.get('sps_hp_field') || '').trim()) {
      setStatus('success');
      setMessage('');
      return;
    }

    const email = String(formData.get('email') || '').trim().toLowerCase();
    if (!isValidEmail(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    lock.current = true;
    setStatus('submitting');
    setMessage('');

    const result = await submitLead(
      String(formData.get('name') || '').trim() || 'N/A',
      email,
      String(formData.get('phone') || '').trim() || 'N/A',
      String(formData.get('message') || '').trim() || 'No additional notes',
      SOURCE_LABELS[source] || 'General',
      tier || 'General',
    );

    if (result.ok) {
      setStatus(result.duplicate ? 'duplicate' : 'success');
      setMessage('');
      return;
    }

    lock.current = false;
    setStatus('error');
    setMessage(SAVE_ERROR_MESSAGE);
  }

  return {
    status,
    message,
    submitting: status === 'submitting',
    handleSubmit,
  };
}

function Honeypot() {
  return (
    <input
      type="text"
      name="sps_hp_field"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className="visually-hidden"
      defaultValue=""
    />
  );
}

function SignupResult({ status, message, center = false }) {
  const text = status === 'success'
    ? SUCCESS_MESSAGE
    : status === 'duplicate'
      ? DUPLICATE_MESSAGE
      : message;

  if (!text) return null;

  return (
    <p
      className={`form-notice${status === 'error' ? ' form-notice--error' : ''}${center ? ' form-notice--center' : ''}`}
      role={status === 'error' ? 'alert' : 'status'}
    >
      {text}
    </p>
  );
}

function EmailRowForm({ source, formStyle, inputStyle, centerNotice = false, showPrivacyNote = false }) {
  const { status, message, submitting, handleSubmit } = useSignup(source);
  const done = status === 'success' || status === 'duplicate';

  if (done) {
    return <SignupResult status={status} center={centerNotice} />;
  }

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <Honeypot />
      <input
        name="email"
        type="email"
        placeholder="you@yourrestaurant.com"
        required
        disabled={submitting}
        autoComplete="email"
        style={inputStyle}
      />
      <button type="submit" className="btn btn--primary" disabled={submitting} aria-busy={submitting}>
        Get my free pass teardown
      </button>
      {showPrivacyNote && (
        <span className="visually-hidden">No spam. Your teardown, a few launch updates, unsubscribe anytime.</span>
      )}
      {status === 'error' && <SignupResult status="error" message={message} center={centerNotice} />}
    </form>
  );
}

function ReserveForm({ tier }) {
  const { status, message, submitting, handleSubmit } = useSignup('pricing', tier);
  const emailId = useId();
  const done = status === 'success' || status === 'duplicate';

  if (done) {
    return <SignupResult status={status} />;
  }

  return (
    <form onSubmit={handleSubmit}>
      <Honeypot />
      <label className="visually-hidden" htmlFor={emailId}>Email for {tier}</label>
      <input
        id={emailId}
        name="email"
        type="email"
        placeholder="you@yourrestaurant.com"
        required
        disabled={submitting}
        autoComplete="email"
        style={{ ...emailFieldStyle, width: '100%', marginBottom: '12px' }}
      />
      <button
        type="submit"
        className="btn btn--primary w-100 mb-24"
        style={{ textAlign: 'center', width: '100%' }}
        disabled={submitting}
        aria-busy={submitting}
      >
        Reserve my launch spot
      </button>
      {status === 'error' && <SignupResult status="error" message={message} />}
    </form>
  );
}

const Nav = () => (
  <nav className="container s-24">
    <div className="grid grid--2" style={{ alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <svg width="24" height="24" viewBox="0 0 100 100" fill="none">
          <rect x="10" y="20" width="80" height="60" rx="4" fill="#1C1A17"/>
          <rect x="15" y="25" width="70" height="50" rx="2" fill="#B5301B"/>
          <rect x="45" y="45" width="10" height="10" fill="#1C1A17"/>
        </svg>
        <span style={{ fontFamily: "'Archivo', sans-serif", fontSize: '20px', fontWeight: '700' }}>Season Pass Studio</span>
      </div>
      <div className="grid grid--3" style={{ gap: '24px' }}>
        <a href="#how-it-works" className="text-decoration-none">How it works</a>
        <a href="#pricing" className="text-decoration-none">Pricing</a>
        <a href="#faq" className="text-decoration-none">FAQ</a>
        <a href="#hero" className="text-decoration-none btn btn--primary">Get my free pass teardown</a>
      </div>
    </div>
  </nav>
);

const Hero = () => (
  <section id="hero" className="section section--large" style={{ paddingTop: '96px' }}>
    <div className="container">
      <div className="grid grid--2 hero--split">
        <div className="animate-in">
          <h1>Turn your slowest Tuesday into a sold-out season pass</h1>
          <p style={{ fontSize: '20px', marginTop: '16px', marginBottom: '24px' }}>
            Done-for-you pass design, POS setup, and profit reporting for 2–20 location fast casual and QSR groups.
          </p>
          <a href="#demo" className="btn btn--primary" style={{ fontSize: '18px' }}>Get my free pass teardown</a>
          <p className="s-8 mt-32 fg-muted">
            U.S. same-store restaurant traffic has fallen in 15 of the last 16 months — while Wingstop's $27.99 Wing Pass sold out in under a minute.
          </p>
          <div className="mt-48">
            <EmailRowForm
              source="hero"
              showPrivacyNote
              formStyle={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
              inputStyle={{ ...emailFieldStyle, flex: '1', minWidth: '280px' }}
            />
          </div>
        </div>
        <div className="animate-in animate-in-delay-1" style={{ display: 'flex', justifyContent: 'center' }}>
          <div style={{ 
            backgroundColor: '#FAF8F4', 
            border: '1px solid var(--border)', 
            borderRadius: '6px', 
            padding: '24px',
            maxWidth: '560px'
          }}>
            <div style={{ 
              backgroundColor: '#FFFFFF', 
              border: '1px solid var(--border)', 
              borderRadius: '6px',
              padding: '24px'
            }}>
              <div style={{ fontFamily: "'Archivo', sans-serif", fontSize: '16px', fontWeight: '600', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
                PASS PROFIT TEARDOWN — Sample: 6-location taco concept, slow daypart Tue–Wed 2–5 p.m.
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div className="teardown-input-label">What the operator gave us</div>
                  <div className="teardown-input-item">6 locations, Tue–Wed 2–5 p.m. averaging 38 covers/store vs. 110 at lunch peak</div>
                  <div className="teardown-input-item">Average entrée $11.50, food cost 30% ($3.45)</div>
                  <div className="teardown-input-item">Add-on: chips & queso — $4.50 menu / $1.10 cost</div>
                </div>
                <div>
                  <div className="teardown-offer">THE OFFER: "Off-Peak Taco Pass" — $29 for 4 weeks. Free chips & queso with any entrée purchase, valid Tue–Wed 2–5 p.m. only. Capped at 200 passes per store.</div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '14px', marginBottom: '16px' }}>
                    <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>• Worst case — every redeemer is a regular who'd have come anyway, max redemptions: <span style={{ color: '#B5301B' }}>$3,160</span></div>
                    <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>• Expected — 7 visits per pass, 55% of visits incremental: <span style={{ color: '#B5301B' }}>$10,450</span></div>
                    <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>• Sellout — 200 passes, 9 visits, 65% incremental: <span style={{ color: '#B5301B' }}>$13,240</span></div>
                  </div>
                  <div className="teardown-notes">
                    <strong>Launch Notes:</strong>
                    <ul>
                      <li>The required entrée purchase is why the worst case stays positive — the pass holder's freebie costs $1.10, the entrée margin is $8.05.</li>
                      <li>The 200-pass cap protects your line and makes the pass sell faster, not slower.</li>
                      <li>We measure against your matched baseline weeks, so the report shows dollars added — not passes sold.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Problem = () => (
  <section id="problem" className="section">
    <div className="container">
      <h2 className="text-center mb-32">The big chains have a pass playbook. You don't.</h2>
      <div className="grid grid--2">
        <div className="border border-radius-6 p-32">
          <h3>Your Tuesday 2–5 p.m. runs at a third of lunch covers, and raising prices again isn't going to fix it.</h3>
        </div>
        <div className="border border-radius-6 p-32">
          <h3>You've seen Wingstop and Olive Garden sell out passes in minutes — but you have no idea how to price one, cap it, or set the rules so it doesn't eat your margin.</h3>
        </div>
        <div className="border border-radius-6 p-32">
          <h3>The last promo "worked" — sales went up — but you still can't tell if it brought new visits or just gave your regulars a discount.</h3>
        </div>
        <div className="border border-radius-6 p-32">
          <h3>You've paid a social agency $1,500 a month and gotten posts, not profit. Another retainer is the last thing you want.</h3>
        </div>
      </div>
    </div>
  </section>
);

const HowItWorks = () => (
  <section id="how-it-works" className="section section--large">
    <div className="container">
      <h2 className="text-center mb-32">One fixed price. Three steps. No retainer.</h2>
      <div className="grid grid--3">
        <div className="border border-radius-6 p-32 text-center">
          <div style={{ fontSize: '48px', fontWeight: '700', color: '#B5301B', marginBottom: '16px' }}>1</div>
          <h3>Send your numbers</h3>
          <p className="mt-16">Tell us your slowest daypart, average check, and food costs. We model a pass built for your stores — price, scarcity cap, and redemption rules — and show you the worst-case math before you spend a dollar.</p>
        </div>
        <div className="border border-radius-6 p-32 text-center">
          <div style={{ fontSize: '48px', fontWeight: '700', color: '#B5301B', marginBottom: '16px' }}>2</div>
          <h3>We build the launch</h3>
          <p className="mt-16">You get the full kit: offer design, setup instructions for the Square or Toast account you already pay for, campaign creative, and a one-page staff playbook any shift lead can run.</p>
        </div>
        <div className="border border-radius-6 p-32 text-center">
          <div style={{ fontSize: '48px', fontWeight: '700', color: '#B5301B', marginBottom: '16px' }}>3</div>
          <h3>We prove what it made</h3>
          <p className="mt-16">After the campaign, you get an incrementality report against your matched baseline weeks — dollars of contribution added per store, not just passes sold.</p>
        </div>
      </div>
    </div>
  </section>
);

const Demo = () => (
  <section id="demo" className="section">
    <div className="container">
      <p className="text-center mb-24">Here's a real teardown, built from numbers any 6-location operator recognizes.</p>
      <div className="teardown-card">
        <div className="teardown-panel teardown-panel--input">
          <div className="teardown-header">What the operator gave us</div>
          <div className="teardown-input-item">6 locations, Tue–Wed 2–5 p.m. averaging 38 covers/store vs. 110 at lunch peak</div>
          <div className="teardown-input-item">Average entrée $11.50, food cost 30% ($3.45)</div>
          <div className="teardown-input-item">Add-on: chips & queso — $4.50 menu / $1.10 cost</div>
        </div>
        <div className="teardown-panel teardown-panel--output">
          <div className="teardown-header">The pass we'd build</div>
          <div className="teardown-offer">"Off-Peak Taco Pass" — $29 for 4 weeks. Free chips & queso with any entrée purchase, valid Tue–Wed 2–5 p.m. only. Capped at 200 passes per store.</div>
          <div className="teardown-math">
            <div className="teardown-math-row">• Worst case — every redeemer is a regular who'd have come anyway, max redemptions: <span className="fg-accent">$3,160</span></div>
            <div className="teardown-math-row">• Expected — 7 visits per pass, 55% of visits incremental: <span className="fg-accent">$10,450</span></div>
            <div className="teardown-math-row">• Sellout — 200 passes, 9 visits, 65% incremental: <span className="fg-accent">$13,240</span></div>
          </div>
          <div className="teardown-notes">
            <strong>Launch Notes:</strong>
            <ul>
              <li>The required entrée purchase is why the worst case stays positive — the pass holder's freebie costs $1.10, the entrée margin is $8.05.</li>
              <li>The 200-pass cap protects your line and makes the pass sell faster, not slower.</li>
              <li>We measure against your matched baseline weeks, so the report shows dollars added — not passes sold.</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="mt-48 text-center">
        <EmailRowForm
          source="demo"
          centerNotice
          formStyle={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}
          inputStyle={emailFieldStyle}
        />
      </div>
    </div>
  </section>
);

const Benefits = () => (
  <section className="section section--large">
    <div className="container">
      <h2 className="text-center mb-32">A promotion with the math done first</h2>
      <div className="grid grid--3">
        <div className="border border-radius-6 p-32">
          <svg className="icon mb-16" viewBox="0 0 24 24" fill="none">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <h3>Know the worst case before launch</h3>
          <p className="mt-16">Every pass is designed so the downside is modeled in dollars per store before you commit.</p>
        </div>
        <div className="border border-radius-6 p-32">
          <svg className="icon mb-16" viewBox="0 0 24 24" fill="none">
            <path d="M4 10V6a2 2 0 012-2h12a2 2 0 012 2v4" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 14v.01" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 18v4" stroke="currentColor" strokeWidth="2"/>
            <path d="M8 18h8" stroke="currentColor" strokeWidth="2"/>
            <path d="M8 14h.01" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <h3>Runs on your existing POS</h3>
          <p className="mt-16">Configured inside Square or Toast. No new software, no new monthly seat, no replatform.</p>
        </div>
        <div className="border border-radius-6 p-32">
          <svg className="icon mb-16" viewBox="0 0 24 24" fill="none">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2"/>
            <path d="M14 2v6h6" stroke="currentColor" strokeWidth="2"/>
            <path d="M16 13H8" stroke="currentColor" strokeWidth="2"/>
            <path d="M16 17H8" stroke="currentColor" strokeWidth="2"/>
            <path d="M10 9H8" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <h3>Scarcity that protects your line</h3>
          <p className="mt-16">Caps and valid windows sized to your capacity, so a sellout never becomes a Friday-night pileup.</p>
        </div>
        <div className="border border-radius-6 p-32">
          <svg className="icon mb-16" viewBox="0 0 24 24" fill="none">
            <path d="M9 11l3 3L22 4" stroke="currentColor" strokeWidth="2"/>
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <h3>Staff ready in one page</h3>
          <p className="mt-16">A single playbook sheet covers how to ring it, redeem it, and explain it.</p>
        </div>
        <div className="border border-radius-6 p-32">
          <svg className="icon mb-16" viewBox="0 0 24 24" fill="none">
            <path d="M18 20V10" stroke="currentColor" strokeWidth="2"/>
            <path d="M12 20V4" stroke="currentColor" strokeWidth="2"/>
            <path d="M6 20v-6" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <h3>Proof, not vibes</h3>
          <p className="mt-16">The post-campaign report separates new visits from regulars, so you know if it actually made money.</p>
        </div>
        <div className="border border-radius-6 p-32">
          <svg className="icon mb-16" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <circle cx="12" cy="12" r="3" fill="currentColor"/>
            <path d="M12 16a4 4 0 000-8" stroke="currentColor" strokeWidth="2"/>
          </svg>
          <h3>One price, done</h3>
          <p className="mt-16">A fixed-scope project with a deliverable at the end. Not another retainer.</p>
        </div>
      </div>
    </div>
  </section>
);

const Pricing = () => (
  <section id="pricing" className="section">
    <div className="container">
      <h2 className="text-center mb-32">Fixed-scope pricing, no retainer trap</h2>
      <div className="grid grid--3">
        <div className="border border-radius-6 p-32">
          <h3>Season Pass Launch</h3>
          <p className="text-accent mt-8" style={{ fontSize: '36px', fontWeight: '700' }}>$1,495</p>
          <p className="fg-muted mb-24">one-time</p>
          <ul style={{ listStyle: 'none' }}>
            <li className="mb-8">Full pass design with worst/expected/best math for your stores</li>
            <li className="mb-8">Square or Toast setup instructions and campaign creative</li>
            <li className="mb-8">One-page staff playbook</li>
            <li className="mb-8">Post-campaign incrementality report vs. baseline</li>
          </ul>
          <p className="fg-muted mb-24">Best for: groups of 2–4 locations running their first pass.</p>
          <ReserveForm tier="Season Pass Launch" />
          <span className="visually-hidden">Season Pass Launch tier selected</span>
        </div>
        <div className="border border-radius-6 p-32" style={{ border: '2px solid #B5301B' }}>
          <div style={{ color: '#B5301B', fontSize: '12px', fontWeight: '600', marginBottom: '8px' }}>Recommended</div>
          <h3>Multi-Location Launch</h3>
          <p className="text-accent mt-8" style={{ fontSize: '36px', fontWeight: '700' }}>$2,495</p>
          <p className="fg-muted mb-24">one-time</p>
          <ul style={{ listStyle: 'none' }}>
            <li className="mb-8">Everything in Season Pass Launch</li>
            <li className="mb-8">Per-store scarcity caps and valid windows</li>
            <li className="mb-8">Store-by-store contribution breakdown in the report</li>
            <li className="mb-8">Launch support across up to 20 locations</li>
          </ul>
          <p className="fg-muted mb-24">Best for: 5–20 location groups with a central decision-maker.</p>
          <ReserveForm tier="Multi-Location Launch" />
          <span className="visually-hidden">Multi-Location Launch tier selected</span>
        </div>
        <div className="border border-radius-6 p-32">
          <h3>Season Calendar</h3>
          <p className="text-accent mt-8" style={{ fontSize: '36px', fontWeight: '700' }}>$395</p>
          <p className="fg-muted mb-24">per month</p>
          <ul style={{ listStyle: 'none' }}>
            <li className="mb-8">Three to four passes per year on the same stack</li>
            <li className="mb-8">Campaign calendar planned around your slow seasons</li>
            <li className="mb-8">Quarterly incrementality reporting</li>
            <li className="mb-8">Priority turnaround on each launch</li>
          </ul>
          <p className="fg-muted mb-24">Best for: groups that want passes as a year-round traffic lever.</p>
          <ReserveForm tier="Season Calendar" />
          <span className="visually-hidden">Season Calendar tier selected</span>
        </div>
      </div>
    </div>
  </section>
);

const FAQ = () => (
  <section id="faq" className="section section--large">
    <div className="container">
      <h2 className="text-center mb-32">Frequently Asked Questions</h2>
      <div className="border border-radius-6 p-32">
        <div className="mb-24 pb-24 border-b">
          <h3>Q: Won't a pass just give my regulars a discount?</h3>
          <p className="mt-8">A: That's the exact failure we design against. Every pass requires a purchase alongside the freebie, so even if every redeemer is a regular, the math stays positive — and the final report measures new visits against your baseline weeks so you see the truth either way.</p>
        </div>
        <div className="mb-24 pb-24 border-b">
          <h3>Q: What if too many people redeem and I lose money?</h3>
          <p className="mt-8">A: Redemption risk is capped by design: a hard pass limit per store, valid windows restricted to your slow daypart, and a required purchase on every visit. The worst-case scenario is modeled in dollars before you approve anything.</p>
        </div>
        <div className="mb-24 pb-24 border-b">
          <h3>Q: I already pay for Toast/Square loyalty. Why do I need this?</h3>
          <p className="mt-8">A: Your POS can run the mechanics — it can't tell you what to charge, where to cap, or whether the campaign added profit. We do the economics and configure it inside the tools you already own. You buy nothing new.</p>
        </div>
        <div className="mb-24 pb-24 border-b">
          <h3>Q: How is this different from my marketing agency?</h3>
          <p className="mt-8">A: An agency sells you a monthly retainer and posts. This is one fixed-price project with a specific deliverable: a designed pass, a configured POS, a trained staff, and a profit report. When it's done, it's done.</p>
        </div>
        <div className="mb-24 pb-24 border-b">
          <h3>Q: Is this available yet?</h3>
          <p className="mt-8">A: Not yet — we're opening a founding group of operators now. Sign up and you'll get a free Pass Profit Teardown of your slowest daypart when early access opens, before anyone pays anything.</p>
        </div>
        <div>
          <h3>Q: How much work is this for my managers?</h3>
          <p className="mt-8">A: About an hour. The setup instructions are step-by-step for your existing POS, and the staff playbook is one page. Your shift leads don't learn new software.</p>
        </div>
      </div>
    </div>
  </section>
);

const FinalCTA = () => {
  const { status, message, submitting, handleSubmit } = useSignup('final');

  if (status === 'success' || status === 'duplicate') {
    return (
      <section className="section">
        <div className="container text-center">
          <div style={{ padding: '48px' }}>
            <h2 style={{ fontSize: '32px', marginBottom: '16px' }}>
              {status === 'duplicate' ? DUPLICATE_MESSAGE : "Thanks! You're on the list."}
            </h2>
            <p style={{ fontSize: '20px', marginBottom: '32px' }}>We'll email you when early access opens for the Pass Profit Teardown.</p>
            <a href="#hero" className="btn btn--primary">Back to top</a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container text-center">
        <h2>Your slowest daypart is a prepaid campaign waiting to happen — and the worst-case math should be on paper before you launch.</h2>
        <p className="mt-16 mb-32">Join as a founding operator and get a free Pass Profit Teardown of your slowest daypart — yours whether or not you ever run a campaign with us.</p>
        <form onSubmit={handleSubmit} style={{ maxWidth: '520px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Honeypot />
          <input 
            name="name"
            type="text" 
            placeholder="Restaurant name" 
            required
            disabled={submitting}
            autoComplete="organization"
            style={{ padding: '14px 28px', borderRadius: '6px', border: '1px solid var(--border)', fontFamily: 'Inter, sans-serif', textAlign: 'center' }}
          />
          <input 
            name="email"
            type="email" 
            placeholder="you@yourrestaurant.com" 
            required
            disabled={submitting}
            autoComplete="email"
            style={{ padding: '14px 28px', borderRadius: '6px', border: '1px solid var(--border)', fontFamily: 'Inter, sans-serif', textAlign: 'center' }}
          />
          <input 
            name="phone"
            type="tel" 
            placeholder="(555) 555-5555" 
            required
            disabled={submitting}
            autoComplete="tel"
            style={{ padding: '14px 28px', borderRadius: '6px', border: '1px solid var(--border)', fontFamily: 'Inter, sans-serif', textAlign: 'center' }}
          />
          <textarea 
            name="message"
            placeholder="Tell us about your restaurant..." 
            required
            disabled={submitting}
            rows="3"
            style={{ padding: '14px 28px', borderRadius: '6px', border: '1px solid var(--border)', fontFamily: 'Inter, sans-serif', textAlign: 'center', resize: 'none' }}
          />
          {status === 'error' && <SignupResult status="error" message={message} center />}
          <button type="submit" className="btn btn--primary" disabled={submitting} aria-busy={submitting}>Get my free pass teardown</button>
          <span className="fg-muted s-8">No spam. Your teardown, a few launch updates, unsubscribe anytime.</span>
        </form>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="section section--large">
    <div className="container text-center">
      <p className="fg-muted">© 2026 Season Pass Studio. All rights reserved.</p>
    </div>
  </footer>
);

export default function App() {
  return (
    <div>
      <Nav />
      <Hero />
      <Problem />
      <HowItWorks />
      <Demo />
      <Benefits />
      <Pricing />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}
