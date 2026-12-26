import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  LAB_CONFIG_ITEMS,
  LAB_DEVICES,
  WALKTHROUGH_STEPS,
  LabDeviceId,
} from './labData';

const ActiveDirectoryLab3D = React.lazy(() =>
  import('./ActiveDirectoryLab3D').then((m) => ({ default: m.ActiveDirectoryLab3D }))
);

export const HomeLabSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<LabDeviceId | null>('ubuntu-dc');
  const [walkthroughStep, setWalkthroughStep] = useState<number | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  // Lazy-mount the Three.js scene only when the user scrolls near the Home Lab section
  // (never initializes during the 8-second opening intro animation).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad3D(true);
          io.disconnect();
        }
      },
      { rootMargin: '220px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const currentWalkthrough =
    walkthroughStep !== null ? WALKTHROUGH_STEPS[walkthroughStep - 1] : null;
  const activeDeviceInfo = selectedDevice ? LAB_DEVICES[selectedDevice] : null;

  const startWalkthrough = () => {
    setShouldLoad3D(true);
    setWalkthroughStep(1);
    setSelectedDevice('win10-client');
  };

  const setStep = (step: number) => {
    const clamped = Math.max(1, Math.min(WALKTHROUGH_STEPS.length, step));
    setWalkthroughStep(clamped);
    const meta = WALKTHROUGH_STEPS[clamped - 1];
    if (meta.focus === 'all') {
      setSelectedDevice(null);
    } else {
      setSelectedDevice(meta.focus);
    }
  };

  const exitWalkthrough = () => {
    setWalkthroughStep(null);
    setResetSignal((n) => n + 1);
  };

  const handleResetCamera = () => {
    setWalkthroughStep(null);
    setSelectedDevice(null);
    setResetSignal((n) => n + 1);
  };

  return (
    <section
      ref={sectionRef}
      id="home-lab"
      className="st-section st-wrap st-lab-section"
      aria-labelledby="home-lab-heading"
    >
      <div className="st-tag">Home Lab</div>
      <div className="st-row st-lab-header">
        <div>
          <h2 id="home-lab-heading">
            Active Directory <i>Home Lab</i>
          </h2>
          <p className="st-lab-subtitle">
            Ubuntu Samba AD DC &amp; Windows 10 Domain Integration
          </p>
        </div>

        <div className="st-lab-header-actions">
          {walkthroughStep === null ? (
            <button type="button" className="st-btn st-solid" onClick={startWalkthrough}>
              Explore Lab <span>→</span>
            </button>
          ) : (
            <button type="button" className="st-btn" onClick={exitWalkthrough}>
              Exit Walkthrough <span>×</span>
            </button>
          )}
          <button type="button" className="st-btn" onClick={handleResetCamera}>
            Reset Camera
          </button>
        </div>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="st-lab-shell">
        <div className="st-lab-viewport">
          {shouldLoad3D ? (
            <Suspense
              fallback={
                <div className="st-lab-loading" aria-live="polite">
                  <span className="st-mono">Preparing interactive topology…</span>
                </div>
              }
            >
              <ActiveDirectoryLab3D
                selectedDevice={selectedDevice}
                walkthroughStep={walkthroughStep}
                resetSignal={resetSignal}
                onSelectDevice={(id) => {
                  setWalkthroughStep(null);
                  setSelectedDevice(id);
                }}
              />
            </Suspense>
          ) : (
            <div className="st-lab-loading">
              <span className="st-mono">Interactive 3D topology loads when viewed</span>
            </div>
          )}

          <div className="st-lab-hint st-mono" aria-hidden="true">
            Drag to rotate · Click a device to inspect
          </div>

          <div className="st-lab-quick-pills" role="group" aria-label="Select lab device">
            {(['ubuntu-dc', 'vmnet8', 'win10-client'] as LabDeviceId[]).map((id) => {
              const dev = LAB_DEVICES[id];
              const isSelected =
                walkthroughStep !== null
                  ? currentWalkthrough?.focus === id || currentWalkthrough?.focus === 'all'
                  : selectedDevice === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`st-lab-pill${isSelected ? ' is-active' : ''}`}
                  onClick={() => {
                    setShouldLoad3D(true);
                    setWalkthroughStep(null);
                    setSelectedDevice(id);
                  }}
                >
                  {dev.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Walkthrough Panel OR Selected Device Inspector */}
        <div className="st-lab-panel" aria-live="polite">
          {currentWalkthrough ? (
            <div className="st-lab-walkthrough">
              <div className="st-lab-progress-row">
                <small className="st-mono">
                  Step {currentWalkthrough.step} of {WALKTHROUGH_STEPS.length} ·{' '}
                  {currentWalkthrough.badge}
                </small>
                <div className="st-lab-progress-track" aria-hidden="true">
                  {WALKTHROUGH_STEPS.map((s) => (
                    <span
                      key={s.step}
                      className={`st-lab-progress-seg${s.step <= currentWalkthrough.step ? ' is-filled' : ''}`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="st-serif">{currentWalkthrough.title}</h3>
              <p>{currentWalkthrough.description}</p>
              <p className="st-lab-detail-note">{currentWalkthrough.detail}</p>

              <div className="st-lab-walkthrough-controls">
                <button
                  type="button"
                  className="st-btn"
                  disabled={currentWalkthrough.step === 1}
                  onClick={() => setStep(currentWalkthrough.step - 1)}
                >
                  ← Previous
                </button>
                {currentWalkthrough.step < WALKTHROUGH_STEPS.length ? (
                  <button
                    type="button"
                    className="st-btn st-solid"
                    onClick={() => setStep(currentWalkthrough.step + 1)}
                  >
                    Next Step →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="st-btn st-solid"
                    onClick={() => setStep(1)}
                  >
                    Restart Walkthrough ↺
                  </button>
                )}
                <button
                  type="button"
                  className="st-link"
                  onClick={() => setStep(1)}
                >
                  Restart
                </button>
                <button
                  type="button"
                  className="st-link"
                  onClick={exitWalkthrough}
                >
                  Exit
                </button>
              </div>
            </div>
          ) : activeDeviceInfo ? (
            <div className="st-lab-device-info">
              <small className="st-mono">{activeDeviceInfo.role}</small>
              <h3 className="st-serif">{activeDeviceInfo.label}</h3>
              <p>{activeDeviceInfo.summary}</p>
              <dl className="st-lab-specs">
                {activeDeviceInfo.specs.map((sp) => (
                  <div key={sp.label}>
                    <dt>{sp.label}</dt>
                    <dd>{sp.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <div className="st-lab-device-info">
              <small className="st-mono">Topology Overview</small>
              <h3 className="st-serif">cyberlab.internal</h3>
              <p>
                Select a device in the 3D scene or launch the guided walkthrough to explore how the
                Windows 10 workstation discovers and joins the Samba Active Directory domain on
                ubuntu-dc through VMnet8 NAT.
              </p>
              <button type="button" className="st-btn st-solid" onClick={startWalkthrough}>
                Explore Lab <span>→</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Semantic HTML Lab Configuration (always indexed & accessible outside canvas) */}
      <dl className="st-lab-config-grid" aria-label="Verified Active Directory Home Lab configuration">
        {LAB_CONFIG_ITEMS.map((item) => (
          <div key={item.label} className="st-lab-config-card">
            <dt className="st-mono">{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
