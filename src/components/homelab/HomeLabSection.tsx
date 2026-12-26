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
  const [selectedDevice, setSelectedDevice] = useState<LabDeviceId | null>(null);
  const [walkthroughStep, setWalkthroughStep] = useState<number | null>(null);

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
    setSelectedDevice(meta.focus === 'all' ? null : meta.focus);
  };

  const exitWalkthrough = () => {
    setWalkthroughStep(null);
    setSelectedDevice(null);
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
            Designed, Built &amp; Configured by Vivek Rathod
          </p>
          <p className="st-lab-intro">
            I built this home lab using Ubuntu Server, Samba Active Directory and a Windows 10
            client in VMware Workstation. I configured DNS, joined the client to the domain and
            tested network connectivity.
          </p>
        </div>

        {walkthroughStep === null && (
          <div className="st-lab-header-actions">
            <button type="button" className="st-btn st-solid" onClick={startWalkthrough}>
              Explore Lab <span>→</span>
            </button>
          </div>
        )}
      </div>

      <div className="st-lab-shell">
        <div className="st-lab-viewport">
          {shouldLoad3D ? (
            <Suspense
              fallback={
                <div className="st-lab-loading" aria-live="polite">
                  <span className="st-mono">Loading lab model…</span>
                </div>
              }
            >
              <ActiveDirectoryLab3D
                selectedDevice={selectedDevice}
                walkthroughStep={walkthroughStep}
                onSelectDevice={(id) => {
                  setWalkthroughStep(null);
                  setSelectedDevice(id);
                }}
              />
            </Suspense>
          ) : (
            <div className="st-lab-loading">
              <span className="st-mono">Loading lab model…</span>
            </div>
          )}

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

        <div className="st-lab-panel" aria-live="polite">
          {currentWalkthrough ? (
            <div className="st-lab-walkthrough">
              <small className="st-mono">
                Step {currentWalkthrough.step} of {WALKTHROUGH_STEPS.length}
              </small>
              <h3 className="st-serif">{currentWalkthrough.title}</h3>
              <p>{currentWalkthrough.description}</p>

              <div className="st-lab-walkthrough-controls">
                <button
                  type="button"
                  className="st-btn"
                  disabled={currentWalkthrough.step === 1}
                  onClick={() => setStep(currentWalkthrough.step - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="st-btn st-solid"
                  disabled={currentWalkthrough.step === WALKTHROUGH_STEPS.length}
                  onClick={() => setStep(currentWalkthrough.step + 1)}
                >
                  Next
                </button>
                <button type="button" className="st-link" onClick={exitWalkthrough}>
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
              <small className="st-mono">Completed Practical Lab</small>
              <h3 className="st-serif">cyberlab.internal</h3>
              <p>
                This model represents my completed home lab setup. Select a device to see its role,
                or step through how the client connects to the domain.
              </p>
              <button type="button" className="st-btn st-solid" onClick={startWalkthrough}>
                Explore Lab <span>→</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <dl className="st-lab-config-list" aria-label="Home lab configuration">
        {LAB_CONFIG_ITEMS.map((item) => (
          <div key={item.label} className="st-lab-config-item">
            <dt className="st-mono">{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
