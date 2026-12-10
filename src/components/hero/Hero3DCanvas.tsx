import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Shield } from 'lucide-react';

interface Hero3DCanvasProps {
  variant?: 'full' | 'halo';
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({ variant = 'full' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  const isHalo = variant === 'halo';

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = window.matchMedia('(max-width: 767px)').matches;

    if (prefersReducedMotion || isSmallScreen) {
      setUseFallback(true);
      return;
    }

    // Check WebGL support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setUseFallback(true);
        return;
      }
    } catch {
      setUseFallback(true);
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(isHalo ? 40 : 45, width / height, 0.1, 1000);
    camera.position.z = isHalo ? 22 : 18;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: isHalo ? 'low-power' : 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isHalo ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Root Group for subtle interactive rotation
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Preserved 3D Shield Geometry
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 3.2);
    shieldShape.quadraticCurveTo(2.2, 3.0, 2.5, 2.4);
    shieldShape.lineTo(2.5, 0.8);
    shieldShape.quadraticCurveTo(2.3, -1.6, 0, -3.2);
    shieldShape.quadraticCurveTo(-2.3, -1.6, -2.5, 0.8);
    shieldShape.lineTo(-2.5, 2.4);
    shieldShape.quadraticCurveTo(-2.2, 3.0, 0, 3.2);

    const extrudeSettings = {
      depth: 0.6,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.18,
      bevelThickness: 0.2,
    };

    const shieldGeometry = new THREE.ExtrudeGeometry(shieldShape, extrudeSettings);
    shieldGeometry.center();

    const shieldMaterial = new THREE.MeshStandardMaterial({
      color: 0xf4f8fd,
      roughness: 0.25,
      metalness: 0.2,
      emissive: 0x0066ff,
      emissiveIntensity: 0.06,
    });

    const shieldMesh = new THREE.Mesh(shieldGeometry, shieldMaterial);
    if (isHalo) {
      shieldMesh.scale.setScalar(0.28);
      shieldMesh.position.set(6.15, 5.85, 1.5);
    }
    rootGroup.add(shieldMesh);

    // Shield Inner Core Emblem
    const coreShape = new THREE.Shape();
    coreShape.moveTo(0, 2.0);
    coreShape.lineTo(1.4, 1.4);
    coreShape.lineTo(1.4, 0.4);
    coreShape.quadraticCurveTo(1.2, -0.8, 0, -1.8);
    coreShape.quadraticCurveTo(-1.2, -0.8, -1.4, 0.4);
    coreShape.lineTo(-1.4, 1.4);
    coreShape.closePath();

    const coreGeometry = new THREE.ExtrudeGeometry(coreShape, {
      depth: 0.3,
      bevelEnabled: true,
      bevelSize: 0.1,
      bevelThickness: 0.1,
    });
    coreGeometry.center();

    const coreMaterial = new THREE.MeshStandardMaterial({
      color: 0x0066ff,
      roughness: 0.15,
      metalness: 0.6,
      emissive: 0x00d2ff,
      emissiveIntensity: 0.18,
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    coreMesh.position.z = 0.4;
    shieldMesh.add(coreMesh);

    // 2. Subtle Rotating Geometric Outer Rings
    const ringGeometry1 = new THREE.TorusGeometry(isHalo ? 6.8 : 4.8, isHalo ? 0.026 : 0.03, 16, 100);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x0066ff,
      transparent: true,
      opacity: isHalo ? 0.28 : 0.35,
    });
    const ring1 = new THREE.Mesh(ringGeometry1, ringMaterial);
    ring1.rotation.x = Math.PI / 3.2;
    ring1.rotation.y = isHalo ? -0.3 : 0;
    rootGroup.add(ring1);

    const ringGeometry2 = new THREE.TorusGeometry(isHalo ? 7.3 : 5.4, isHalo ? 0.02 : 0.02, 16, 100);
    const ringMaterial2 = new THREE.MeshBasicMaterial({
      color: 0x00d2ff,
      transparent: true,
      opacity: isHalo ? 0.20 : 0.25,
    });
    const ring2 = new THREE.Mesh(ringGeometry2, ringMaterial2);
    ring2.rotation.y = Math.PI / 3.5;
    ring2.rotation.x = isHalo ? 0.35 : 0;
    rootGroup.add(ring2);

    // 3. Network Nodes & Connected Perimeter Edges
    const nodeCount = isHalo ? 14 : 14;
    const nodePositions: THREE.Vector3[] = [];
    const nodeGeometry = new THREE.SphereGeometry(isHalo ? 0.095 : 0.12, 14, 14);
    const nodeMaterial = new THREE.MeshStandardMaterial({
      color: 0x0066ff,
      emissive: 0x00d2ff,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      transparent: isHalo,
      opacity: isHalo ? 0.8 : 1,
    });

    const nodesGroup = new THREE.Group();
    rootGroup.add(nodesGroup);

    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = isHalo ? 6.45 + (i % 3) * 0.45 : 4.2 + Math.random() * 2.5;
      const x = isHalo ? Math.cos(angle) * radius : radius * Math.sin(Math.acos(2 * Math.random() - 1)) * Math.cos(angle);
      const y = isHalo ? Math.sin(angle) * radius : radius * Math.sin(Math.acos(2 * Math.random() - 1)) * Math.sin(angle);
      const z = isHalo ? ((i % 2 === 0 ? 1 : -1) * 0.9) : (Math.random() - 0.5) * 3;

      const pos = new THREE.Vector3(x, y, z);
      nodePositions.push(pos);

      const sphere = new THREE.Mesh(nodeGeometry, nodeMaterial);
      sphere.position.copy(pos);
      nodesGroup.add(sphere);
    }

    const linePositions: number[] = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dist = nodePositions[i].distanceTo(nodePositions[j]);
        if (dist < (isHalo ? 4.2 : 4.0)) {
          linePositions.push(nodePositions[i].x, nodePositions[i].y, nodePositions[i].z);
          linePositions.push(nodePositions[j].x, nodePositions[j].y, nodePositions[j].z);
        }
      }
      if (!isHalo && i % 3 === 0) {
        linePositions.push(nodePositions[i].x, nodePositions[i].y, nodePositions[i].z);
        linePositions.push(0, 0, 0);
      }
    }

    const linesGeometry = new THREE.BufferGeometry();
    linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const linesMaterial = new THREE.LineBasicMaterial({
      color: 0x0066ff,
      transparent: true,
      opacity: isHalo ? 0.20 : 0.15,
    });
    const lineSegments = new THREE.LineSegments(linesGeometry, linesMaterial);
    nodesGroup.add(lineSegments);

    // 4. Minimal Ambient Data Particles
    const particleCount = isHalo ? 42 : 120;
    const particleGeometry = new THREE.BufferGeometry();
    const particleCoords = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      if (isHalo) {
        const a = Math.random() * Math.PI * 2;
        const r = 5.6 + Math.random() * 2.2;
        particleCoords[i] = Math.cos(a) * r;
        particleCoords[i + 1] = Math.sin(a) * r;
        particleCoords[i + 2] = (Math.random() - 0.5) * 3;
      } else {
        particleCoords[i] = (Math.random() - 0.5) * 16;
        particleCoords[i + 1] = (Math.random() - 0.5) * 16;
        particleCoords[i + 2] = (Math.random() - 0.5) * 12;
      }
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particleCoords, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0x0066ff,
      size: isHalo ? 0.065 : 0.08,
      transparent: true,
      opacity: isHalo ? 0.3 : 0.45,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    rootGroup.add(particles);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight1.position.set(10, 15, 12);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x0066ff, 1.4);
    dirLight2.position.set(-10, -10, 5);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x00d2ff, 2.0, 22);
    pointLight.position.set(isHalo ? 5 : 0, isHalo ? 5 : 0, 5);
    scene.add(pointLight);

    // Damped Mouse Parallax
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);

      targetRotationY = x * (isHalo ? 0.14 : 0.4);
      targetRotationX = -y * (isHalo ? 0.1 : 0.3);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Resize
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      if (!newWidth || !newHeight) return;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // Pause animation when off-screen
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsedTime = clock.getElapsedTime();

      rootGroup.rotation.y += (targetRotationY - rootGroup.rotation.y) * 0.05;
      rootGroup.rotation.x += (targetRotationX - rootGroup.rotation.x) * 0.05;

      if (isHalo) {
        shieldMesh.position.y = 5.85 + Math.sin(elapsedTime * 1.4) * 0.12;
        shieldMesh.rotation.y = -0.22 + Math.sin(elapsedTime * 0.75) * 0.14;
      } else {
        shieldMesh.position.y = Math.sin(elapsedTime * 1.5) * 0.25;
        shieldMesh.rotation.y = Math.sin(elapsedTime * 0.8) * 0.12;
      }

      ring1.rotation.z = elapsedTime * 0.14;
      ring2.rotation.z = -elapsedTime * 0.1;

      nodesGroup.rotation.z = elapsedTime * 0.04;
      particles.rotation.z = -elapsedTime * 0.03;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      observer.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      shieldGeometry.dispose();
      shieldMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      ringGeometry1.dispose();
      ringGeometry2.dispose();
      ringMaterial.dispose();
      ringMaterial2.dispose();
      nodeGeometry.dispose();
      nodeMaterial.dispose();
      linesGeometry.dispose();
      linesMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
    };
  }, [isHalo]);

  if (useFallback) {
    if (isHalo) return null;

    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-surface-50 rounded-3xl border border-border">
        <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-blue-electric to-navy flex items-center justify-center text-white shadow-xl shadow-blue-electric/25 mb-4">
          <Shield className="w-14 h-14" />
        </div>
        <p className="text-sm font-semibold text-navy">Cybersecurity Defensive Core</p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={
        isHalo
          ? 'w-full h-full relative pointer-events-none'
          : 'w-full h-[450px] sm:h-[520px] lg:h-[600px] relative pointer-events-auto cursor-grab active:cursor-grabbing'
      }
      aria-hidden={isHalo ? 'true' : undefined}
      aria-label={isHalo ? undefined : 'Interactive 3D Cybersecurity Shield Visualizer'}
    />
  );
};
