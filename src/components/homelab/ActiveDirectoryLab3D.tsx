import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { LabDeviceId } from './labData';

interface ActiveDirectoryLab3DProps {
  selectedDevice: LabDeviceId | null;
  walkthroughStep: number | null;
  onSelectDevice: (id: LabDeviceId | null) => void;
}

function makeScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, '#0e3c38');
    grad.addColorStop(1, '#092725');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Simple Windows-style dialog card
    ctx.fillStyle = '#eff2e6';
    ctx.fillRect(96, 62, 320, 168);
    ctx.fillStyle = '#092f29';
    ctx.fillRect(96, 62, 320, 26);

    ctx.fillStyle = '#d6ebe0';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('SYSTEM PROPERTIES', 110, 79);

    ctx.fillStyle = '#092f29';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('Windows 10 Client', 116, 118);

    ctx.fillStyle = '#11745b';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('Domain: cyberlab.internal', 116, 148);
    ctx.fillStyle = '#33524b';
    ctx.font = '12px monospace';
    ctx.fillText('DNS: Samba Internal DNS', 116, 174);
    ctx.fillText('Network: VMnet8 NAT', 116, 198);

    // Taskbar
    ctx.fillStyle = '#071f1e';
    ctx.fillRect(0, 286, 512, 34);
    ctx.fillStyle = '#a6f0c2';
    ctx.fillRect(14, 296, 6, 6);
    ctx.fillRect(22, 296, 6, 6);
    ctx.fillRect(14, 304, 6, 6);
    ctx.fillRect(22, 304, 6, 6);
    ctx.fillStyle = '#c6d8cf';
    ctx.font = '11px monospace';
    ctx.fillText('cyberlab.internal', 40, 307);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSwitchLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0d2b29';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = 'rgba(166, 240, 194, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 492, 172);
    ctx.fillStyle = '#d4e6db';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VMnet8 NAT', 256, 88);
    ctx.fillStyle = '#9ec0b2';
    ctx.font = '20px Arial, sans-serif';
    ctx.fillText('VMware Virtual Network', 256, 132);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getCameraTargetForFocus(focus: LabDeviceId | 'all' | null): {
  angle: number;
  pitch: number;
  radius: number;
  lookAt: THREE.Vector3;
} {
  switch (focus) {
    case 'ubuntu-dc':
      return {
        angle: -0.52,
        pitch: 0.42,
        radius: 9.6,
        lookAt: new THREE.Vector3(-3.0, 1.35, -0.25),
      };
    case 'vmnet8':
      return {
        angle: 0.04,
        pitch: 0.54,
        radius: 8.6,
        lookAt: new THREE.Vector3(0, 0.45, 0.3),
      };
    case 'win10-client':
      return {
        angle: 0.5,
        pitch: 0.44,
        radius: 8.8,
        lookAt: new THREE.Vector3(3.0, 0.85, 0.25),
      };
    default:
      return {
        angle: 0.14,
        pitch: 0.5,
        radius: 13.8,
        lookAt: new THREE.Vector3(0, 1.05, 0),
      };
  }
}

export const ActiveDirectoryLab3D: React.FC<ActiveDirectoryLab3DProps> = ({
  selectedDevice,
  walkthroughStep,
  onSelectDevice,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const selectedRef = useRef<LabDeviceId | null>(selectedDevice);
  const stepRef = useRef<number | null>(walkthroughStep);
  const onSelectRef = useRef(onSelectDevice);

  const targetCamRef = useRef(getCameraTargetForFocus(null));
  const currentCamRef = useRef({
    angle: 0.14,
    pitch: 0.5,
    radius: 13.8,
    lookAt: new THREE.Vector3(0, 1.05, 0),
  });
  const requestRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    selectedRef.current = selectedDevice;
    stepRef.current = walkthroughStep;
    onSelectRef.current = onSelectDevice;

    let focus: LabDeviceId | 'all' | null = selectedDevice;
    if (walkthroughStep === 1) focus = 'win10-client';
    else if (walkthroughStep === 2) focus = 'vmnet8';
    else if (walkthroughStep === 3) focus = 'ubuntu-dc';
    else if (walkthroughStep === 4) focus = 'all';

    targetCamRef.current = getCameraTargetForFocus(focus);
    requestRenderRef.current();
  }, [selectedDevice, walkthroughStep, onSelectDevice]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const getSize = () => ({
      width: Math.max(container.clientWidth, 280),
      height: Math.max(container.clientHeight, 260),
    });

    const { width: initW, height: initH } = getSize();
    renderer.setSize(initW, initH);
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D illustration of my Active Directory Home Lab showing Ubuntu Server, VMware VMnet8 NAT virtual switch, and Windows 10 client'
    );
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 80);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    // Soft, natural lighting
    const hemiLight = new THREE.HemisphereLight(0xf4f7ef, 0x16443d, 1.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fbf2, 1.75);
    keyLight.position.set(8, 14, 11);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xaad5c0, 0.55);
    fillLight.position.set(-8, 6, -7);
    scene.add(fillLight);

    // Subtle floor grid
    const gridHelper = new THREE.GridHelper(18, 24, 0x3b7061, 0x1e473f);
    gridHelper.position.y = 0;
    const updateThemePalette = () => {
      const isDark =
        document.documentElement.classList.contains('night') ||
        document.body.classList.contains('night');
      scene.background = new THREE.Color(isDark ? 0x07211f : 0x0b3531);
      hemiLight.intensity = isDark ? 1.38 : 1.5;
      const mats = Array.isArray(gridHelper.material)
        ? gridHelper.material
        : [gridHelper.material];
      mats.forEach((m, idx) => {
        if (m instanceof THREE.LineBasicMaterial) {
          m.color.setHex(idx === 0 ? 0x386a5c : 0x1e453e);
          m.transparent = true;
          m.opacity = idx === 0 ? 0.34 : 0.2;
        }
      });
    };
    scene.add(gridHelper);
    updateThemePalette();

    // Shared materials
    const darkMetalMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1c2b2a, metalness: 0.55, roughness: 0.42 })
    );
    const rackTrimMat = track(
      new THREE.MeshStandardMaterial({ color: 0x314945, metalness: 0.62, roughness: 0.34 })
    );
    const bezelMat = track(
      new THREE.MeshStandardMaterial({ color: 0x13201f, metalness: 0.4, roughness: 0.55 })
    );
    const ventMat = track(
      new THREE.MeshStandardMaterial({ color: 0x081211, metalness: 0.2, roughness: 0.85 })
    );
    const contactShadowMat = track(
      new THREE.MeshBasicMaterial({ color: 0x021210, transparent: true, opacity: 0.42 })
    );
    const subtleRingMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xa6f0c2,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
      })
    );
    const switchBodyMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1b4640, metalness: 0.48, roughness: 0.36 })
    );
    const laptopShellMat = track(
      new THREE.MeshStandardMaterial({ color: 0x2a403d, metalness: 0.55, roughness: 0.36 })
    );
    const keycapMat = track(
      new THREE.MeshStandardMaterial({ color: 0x101c1b, metalness: 0.28, roughness: 0.62 })
    );

    const pickables: THREE.Object3D[] = [];
    const deviceRings: Record<LabDeviceId, THREE.Mesh> = {} as Record<LabDeviceId, THREE.Mesh>;
    const registerDevice = (id: LabDeviceId, group: THREE.Group, ring: THREE.Mesh) => {
      deviceRings[id] = ring;
      group.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.userData.deviceId = id;
          pickables.push(child);
        }
      });
    };

    const makeSelectionRing = (radius: number, x: number, z: number) => {
      const geo = track(new THREE.RingGeometry(radius - 0.06, radius, 48));
      const mat = subtleRingMat.clone();
      track(mat);
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.014, z);
      scene.add(ring);
      return ring;
    };

    // 1. Ubuntu Server Rack (ubuntu-dc)
    const serverGroup = new THREE.Group();
    serverGroup.position.set(-3.2, 0, -0.3);

    const rackShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(2.3, 2.1)), contactShadowMat);
    rackShadow.rotation.x = -Math.PI / 2;
    rackShadow.position.y = 0.008;
    serverGroup.add(rackShadow);

    const rackBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.14, 1.55)), rackTrimMat);
    rackBase.position.y = 0.07;
    serverGroup.add(rackBase);

    const rackTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.12, 1.55)), rackTrimMat);
    rackTop.position.y = 2.74;
    serverGroup.add(rackTop);

    const postGeo = track(new THREE.BoxGeometry(0.11, 2.58, 0.11));
    [
      [-0.78, -0.68],
      [0.78, -0.68],
      [-0.78, 0.68],
      [0.78, 0.68],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, rackTrimMat);
      post.position.set(px, 1.41, pz);
      serverGroup.add(post);
    });

    const sideGeo = track(new THREE.BoxGeometry(0.06, 2.48, 1.32));
    [-0.81, 0.81].forEach((sx) => {
      const side = new THREE.Mesh(sideGeo, darkMetalMat);
      side.position.set(sx, 1.41, 0);
      serverGroup.add(side);
    });

    const backPanel = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 2.48, 0.06)), darkMetalMat);
    backPanel.position.set(0, 1.41, -0.71);
    serverGroup.add(backPanel);

    const ledMaterials: THREE.MeshBasicMaterial[] = [];
    const chassisGeo = track(new THREE.BoxGeometry(1.52, 0.5, 1.34));
    const bezelGeo = track(new THREE.BoxGeometry(1.48, 0.44, 0.08));
    const ventGeo = track(new THREE.BoxGeometry(0.68, 0.045, 0.04));
    const driveGeo = track(new THREE.BoxGeometry(0.16, 0.28, 0.05));
    const ledGeo = track(new THREE.SphereGeometry(0.025, 8, 8));

    for (let i = 0; i < 4; i++) {
      const cy = 0.45 + i * 0.58;
      const chassis = new THREE.Mesh(chassisGeo, darkMetalMat);
      chassis.position.set(0, cy, -0.02);
      serverGroup.add(chassis);

      const bezel = new THREE.Mesh(bezelGeo, bezelMat);
      bezel.position.set(0, cy, 0.65);
      serverGroup.add(bezel);

      for (let v = -1; v <= 1; v++) {
        const vent = new THREE.Mesh(ventGeo, ventMat);
        vent.position.set(-0.26, cy + v * 0.095, 0.69);
        serverGroup.add(vent);
      }

      for (let d = 0; d < 2; d++) {
        const drive = new THREE.Mesh(driveGeo, rackTrimMat);
        drive.position.set(0.28 + d * 0.2, cy, 0.69);
        serverGroup.add(drive);
      }

      const lMat = track(new THREE.MeshBasicMaterial({ color: 0x7fdcb0 }));
      ledMaterials.push(lMat);
      const led = new THREE.Mesh(ledGeo, lMat);
      led.position.set(0.62, cy + 0.12, 0.7);
      serverGroup.add(led);
    }

    scene.add(serverGroup);
    registerDevice('ubuntu-dc', serverGroup, makeSelectionRing(1.52, -3.2, -0.3));

    // 2. VMware Virtual Network Switch (VMnet8 NAT)
    const switchGroup = new THREE.Group();
    switchGroup.position.set(0, 0, 0.35);

    const swShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(2.55, 1.5)), contactShadowMat);
    swShadow.rotation.x = -Math.PI / 2;
    swShadow.position.y = 0.008;
    switchGroup.add(swShadow);

    const pedestal = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.12, 1.15)), rackTrimMat);
    pedestal.position.y = 0.06;
    switchGroup.add(pedestal);

    const swBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.05, 0.36, 0.98)), switchBodyMat);
    swBody.position.y = 0.3;
    switchGroup.add(swBody);

    const swLabelTex = track(makeSwitchLabelTexture());
    const swLabelMat = track(new THREE.MeshBasicMaterial({ map: swLabelTex }));
    const swLabelPlate = new THREE.Mesh(track(new THREE.PlaneGeometry(1.75, 0.65)), swLabelMat);
    swLabelPlate.rotation.x = -Math.PI / 2;
    swLabelPlate.position.set(0, 0.486, 0);
    switchGroup.add(swLabelPlate);

    const portGeo = track(new THREE.BoxGeometry(0.14, 0.13, 0.05));
    const swLedGeo = track(new THREE.BoxGeometry(0.05, 0.035, 0.03));
    const swLedMat = track(new THREE.MeshBasicMaterial({ color: 0x89d9b4 }));
    for (let p = 0; p < 8; p++) {
      const px = -0.77 + p * 0.22;
      const port = new THREE.Mesh(portGeo, ventMat);
      port.position.set(px, 0.27, 0.49);
      switchGroup.add(port);

      const sLed = new THREE.Mesh(swLedGeo, swLedMat);
      sLed.position.set(px, 0.39, 0.495);
      switchGroup.add(sLed);
    }

    scene.add(switchGroup);
    registerDevice('vmnet8', switchGroup, makeSelectionRing(1.48, 0, 0.35));

    // 3. Windows 10 Client Laptop
    const clientGroup = new THREE.Group();
    clientGroup.position.set(3.2, 0, 0.25);

    const clShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(2.35, 1.9)), contactShadowMat);
    clShadow.rotation.x = -Math.PI / 2;
    clShadow.position.y = 0.008;
    clientGroup.add(clShadow);

    const pad = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.06, 1.65)), rackTrimMat);
    pad.position.y = 0.03;
    clientGroup.add(pad);

    const base = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.1, 1.24)), laptopShellMat);
    base.position.set(0, 0.11, 0.12);
    clientGroup.add(base);

    const kbTray = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 0.02, 0.62)), bezelMat);
    kbTray.position.set(0, 0.165, 0.0);
    clientGroup.add(kbTray);

    const keyGeo = track(new THREE.BoxGeometry(0.11, 0.025, 0.1));
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 10; col++) {
        const key = new THREE.Mesh(keyGeo, keycapMat);
        key.position.set(-0.58 + col * 0.13, 0.18, -0.19 + row * 0.125);
        clientGroup.add(key);
      }
    }

    const trackpad = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.015, 0.28)), rackTrimMat);
    trackpad.position.set(0, 0.165, 0.52);
    clientGroup.add(trackpad);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.15, -0.49);
    lidPivot.rotation.x = -0.22;

    const lid = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 1.16, 0.08)), laptopShellMat);
    lid.position.set(0, 0.58, 0);
    lidPivot.add(lid);

    const screenBezel = new THREE.Mesh(track(new THREE.PlaneGeometry(1.66, 1.04)), bezelMat);
    screenBezel.position.set(0, 0.58, 0.044);
    lidPivot.add(screenBezel);

    const screenTex = track(makeScreenTexture());
    const screenMat = track(new THREE.MeshBasicMaterial({ map: screenTex }));
    const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(1.56, 0.96)), screenMat);
    screen.position.set(0, 0.58, 0.048);
    lidPivot.add(screen);

    clientGroup.add(lidPivot);
    scene.add(clientGroup);
    registerDevice('win10-client', clientGroup, makeSelectionRing(1.48, 3.2, 0.25));

    // Restrained connection cables + gentle packet indicators (visible during walkthrough)
    const curveLeft = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.35, 0.34, -0.15),
      new THREE.Vector3(-1.7, 0.14, 0.18),
      new THREE.Vector3(-1.05, 0.26, 0.35),
    ]);
    const curveRight = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.05, 0.26, 0.35),
      new THREE.Vector3(1.75, 0.14, 0.36),
      new THREE.Vector3(2.3, 0.14, 0.28),
    ]);

    const tubeMat = track(
      new THREE.MeshBasicMaterial({ color: 0x4b997f, transparent: true, opacity: 0.7 })
    );
    scene.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(curveLeft, 24, 0.028, 8, false)), tubeMat),
      new THREE.Mesh(track(new THREE.TubeGeometry(curveRight, 24, 0.028, 8, false)), tubeMat)
    );

    const packetGeo = track(new THREE.SphereGeometry(0.068, 12, 12));
    const packetMat = track(new THREE.MeshBasicMaterial({ color: 0xc2f5d8 }));
    const pktLeft = new THREE.Mesh(packetGeo, packetMat);
    const pktRight = new THREE.Mesh(packetGeo, packetMat);
    scene.add(pktLeft, pktRight);

    // Drag rotation & click selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragMoved = false;
    let lastX = 0;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      dragMoved = false;
      lastX = e.clientX;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      if (Math.abs(dx) > 2) dragMoved = true;
      targetCamRef.current = {
        ...targetCamRef.current,
        angle: targetCamRef.current.angle - dx * 0.008,
      };
      currentCamRef.current.angle = targetCamRef.current.angle;
      requestRenderRef.current();
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
      if (!dragMoved) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(pickables, false);
        if (hits.length > 0) {
          const devId = hits[0].object.userData.deviceId as LabDeviceId | undefined;
          if (devId) onSelectRef.current(devId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    const themeObs = new MutationObserver(updateThemePalette);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    themeObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    const handleResize = () => {
      const { width, height } = getSize();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderOnce(performance.now() * 0.001);
    };
    window.addEventListener('resize', handleResize);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let inView = true;
    let tabVisible = !document.hidden;
    let rafId: number | null = null;
    const startTime = performance.now() * 0.001;

    const renderOnce = (t: number) => {
      const cur = currentCamRef.current;
      const tgt = targetCamRef.current;
      const lerp = reducedMotion ? 1 : 0.08;

      cur.angle += (tgt.angle - cur.angle) * lerp;
      cur.pitch += (tgt.pitch - cur.pitch) * lerp;
      cur.radius += (tgt.radius - cur.radius) * lerp;
      cur.lookAt.lerp(tgt.lookAt, lerp);

      camera.position.set(
        cur.lookAt.x + Math.sin(cur.angle) * Math.cos(cur.pitch) * cur.radius,
        cur.lookAt.y + Math.sin(cur.pitch) * cur.radius,
        cur.lookAt.z + Math.cos(cur.angle) * Math.cos(cur.pitch) * cur.radius
      );
      camera.lookAt(cur.lookAt);

      const step = stepRef.current;
      const sel = selectedRef.current;
      const activeIds: LabDeviceId[] =
        step === 1
          ? ['win10-client']
          : step === 2
          ? ['vmnet8']
          : step === 3
          ? ['ubuntu-dc']
          : step === 4
          ? ['ubuntu-dc', 'vmnet8', 'win10-client']
          : sel
          ? [sel]
          : [];

      (['ubuntu-dc', 'vmnet8', 'win10-client'] as LabDeviceId[]).forEach((id) => {
        const mat = deviceRings[id].material as THREE.MeshBasicMaterial;
        mat.opacity = activeIds.includes(id) ? 0.62 : 0.12;
      });

      // Gentle LED heartbeat on server
      ledMaterials.forEach((m, i) => {
        if (reducedMotion) {
          m.color.setHex(0x7fdcb0);
        } else {
          const on = Math.sin(t * 1.8 + i * 1.7) > -0.3;
          m.color.setHex(on ? 0x7fdcb0 : 0x224a3f);
        }
      });

      // Show calm packet movement primarily during walkthrough steps 2 & 4
      const showPackets = step === 2 || step === 4;
      pktLeft.visible = showPackets;
      pktRight.visible = showPackets;
      if (showPackets) {
        const u = reducedMotion ? 0.5 : 1 - ((t * 0.42) % 1);
        pktRight.position.copy(curveRight.getPointAt(u));
        pktLeft.position.copy(curveLeft.getPointAt(u));
      }

      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = () => {
      if (!inView || !tabVisible) {
        stopLoop();
        return;
      }
      renderOnce(performance.now() * 0.001 - startTime);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      } else {
        stopLoop();
      }
    };

    const startLoop = () => {
      if (rafId === null && inView && tabVisible) {
        renderOnce(performance.now() * 0.001 - startTime);
        if (!reducedMotion) rafId = requestAnimationFrame(tick);
      }
    };

    requestRenderRef.current = () => {
      renderOnce(performance.now() * 0.001 - startTime);
      startLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (tabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      themeObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);

      disposables.forEach((d) => d.dispose());
      gridHelper.geometry.dispose();
      const gMats = Array.isArray(gridHelper.material)
        ? gridHelper.material
        : [gridHelper.material];
      gMats.forEach((m) => m.dispose());

      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="st-lab-fallback" role="region" aria-label="Active Directory Home Lab overview">
        <div className="st-lab-fallback-node">
          <small className="st-mono">Domain Controller</small>
          <strong>ubuntu-dc</strong>
          <span>Ubuntu Server · Samba Active Directory</span>
        </div>
        <div className="st-lab-fallback-link" aria-hidden="true">↔</div>
        <div className="st-lab-fallback-node">
          <small className="st-mono">Virtual Network</small>
          <strong>VMnet8 NAT</strong>
          <span>VMware Workstation</span>
        </div>
        <div className="st-lab-fallback-link" aria-hidden="true">↔</div>
        <div className="st-lab-fallback-node">
          <small className="st-mono">Client</small>
          <strong>Windows 10</strong>
          <span>cyberlab.internal</span>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="st-lab-canvas-mount" />;
};
