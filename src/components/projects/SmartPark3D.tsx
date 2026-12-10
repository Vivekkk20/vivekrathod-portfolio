import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Layers, Eye, Car, Bike } from 'lucide-react';

interface SlotData {
  id: string;
  type: 'Two-Wheeler' | 'Four-Wheeler';
  rate: number;
  status: 'Available' | 'Occupied' | 'Reserved';
  vehicleNumber?: string;
  driverName?: string;
}

export const SmartPark3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [selectedSlot, setSelectedSlot] = useState<SlotData | null>(null);

  // Initial mock slot dataset for interactive demonstration
  const [slots, setSlots] = useState<SlotData[]>([
    { id: 'S01', type: 'Two-Wheeler', rate: 10, status: 'Occupied', vehicleNumber: 'MH-15-EV-4091', driverName: 'A. Sharma' },
    { id: 'S02', type: 'Two-Wheeler', rate: 10, status: 'Available' },
    { id: 'S03', type: 'Two-Wheeler', rate: 10, status: 'Occupied', vehicleNumber: 'MH-15-BK-8821', driverName: 'R. Patil' },
    { id: 'S04', type: 'Two-Wheeler', rate: 10, status: 'Available' },
    { id: 'S05', type: 'Two-Wheeler', rate: 10, status: 'Available' },
    { id: 'S06', type: 'Two-Wheeler', rate: 10, status: 'Reserved', vehicleNumber: 'MH-15-ZX-1002' },
    { id: 'S07', type: 'Four-Wheeler', rate: 20, status: 'Occupied', vehicleNumber: 'MH-15-AB-1234', driverName: 'V. Rathod' },
    { id: 'S08', type: 'Four-Wheeler', rate: 20, status: 'Available' },
    { id: 'S09', type: 'Four-Wheeler', rate: 20, status: 'Occupied', vehicleNumber: 'MH-15-TC-7711', driverName: 'S. Kulkarni' },
    { id: 'S10', type: 'Four-Wheeler', rate: 20, status: 'Available' },
    { id: 'S11', type: 'Four-Wheeler', rate: 20, status: 'Occupied', vehicleNumber: 'MH-15-NN-9009', driverName: 'K. Deshmukh' },
    { id: 'S12', type: 'Four-Wheeler', rate: 20, status: 'Available' },
  ]);

  useEffect(() => {
    if (viewMode !== '3d') return;

    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 16, 22);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // Ground Asphalt Plane
    const groundGeo = new THREE.PlaneGeometry(28, 20);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.8,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Center divider roadway lines
    const roadLineGeo = new THREE.PlaneGeometry(26, 0.3);
    const roadLineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const roadLine = new THREE.Mesh(roadLineGeo, roadLineMat);
    roadLine.rotation.x = -Math.PI / 2;
    roadLine.position.y = 0.01;
    scene.add(roadLine);

    // Slot bays creation
    const slotMeshes: THREE.Mesh[] = [];

    slots.forEach((slot, index) => {
      const isTwoWheeler = slot.type === 'Two-Wheeler';
      // S01-S06 on Top Row (Z = -5), S07-S12 on Bottom Row (Z = 5)
      const row = isTwoWheeler ? -5 : 5;
      const colIndex = index % 6;
      const colX = (colIndex - 2.5) * 4.2;

      const slotW = isTwoWheeler ? 3.4 : 3.8;
      const slotD = isTwoWheeler ? 5.0 : 6.2;

      // Slot border line / pad
      const padGeo = new THREE.PlaneGeometry(slotW, slotD);
      const padMat = new THREE.MeshStandardMaterial({
        color:
          slot.status === 'Available'
            ? 0x059669
            : slot.status === 'Occupied'
            ? 0xd97706
            : 0x2563eb,
        roughness: 0.5,
      });
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(colX, 0.02, row);
      pad.userData = { slot };
      scene.add(pad);
      slotMeshes.push(pad);

      // If occupied, add low-poly vehicle mesh
      if (slot.status === 'Occupied') {
        const vehicleGroup = new THREE.Group();
        if (isTwoWheeler) {
          // Scooter geometry: slender box + seat
          const bikeBodyGeo = new THREE.BoxGeometry(0.8, 1.0, 2.2);
          const bikeBodyMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 });
          const bikeBody = new THREE.Mesh(bikeBodyGeo, bikeBodyMat);
          bikeBody.position.y = 0.6;
          bikeBody.castShadow = true;
          vehicleGroup.add(bikeBody);
        } else {
          // Car geometry: lower chassis + cabin
          const chassisGeo = new THREE.BoxGeometry(2.0, 0.7, 4.0);
          const chassisMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.3, roughness: 0.2 });
          const chassis = new THREE.Mesh(chassisGeo, chassisMat);
          chassis.position.y = 0.45;
          chassis.castShadow = true;
          vehicleGroup.add(chassis);

          const cabinGeo = new THREE.BoxGeometry(1.6, 0.65, 2.2);
          const cabinMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });
          const cabin = new THREE.Mesh(cabinGeo, cabinMat);
          cabin.position.set(0, 1.0, -0.2);
          cabin.castShadow = true;
          vehicleGroup.add(cabin);
        }
        vehicleGroup.position.set(colX, 0, row);
        scene.add(vehicleGroup);
      }
    });

    // Ambient & Directional Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight.position.set(15, 25, 15);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Raycaster for slot clicking
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(slotMeshes);
      if (intersects.length > 0) {
        const clickedSlot = intersects[0].object.userData.slot as SlotData;
        setSelectedSlot(clickedSlot);
      }
    };

    renderer.domElement.addEventListener('click', handleClick);

    // Orbit controls manual drag
    let isDragging = false;
    let prevMouseX = 0;
    let angle = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      prevMouseX = e.clientX;
      angle += deltaX * 0.005;
      camera.position.x = Math.sin(angle) * 22;
      camera.position.z = Math.cos(angle) * 22;
      camera.lookAt(0, 0, 0);
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('click', handleClick);
        renderer.domElement.removeEventListener('mousedown', onMouseDown);
      }
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      groundGeo.dispose();
      groundMat.dispose();
    };
  }, [viewMode, slots]);

  const toggleSlotStatus = (id: string) => {
    setSlots((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const newStatus =
          s.status === 'Available' ? 'Occupied' : s.status === 'Occupied' ? 'Available' : 'Available';
        return {
          ...s,
          status: newStatus,
          vehicleNumber: newStatus === 'Occupied' ? 'MH-15-DEMO' : undefined,
          driverName: newStatus === 'Occupied' ? 'Guest Driver' : undefined,
        };
      })
    );
    if (selectedSlot?.id === id) {
      setSelectedSlot((prev) => (prev ? { ...prev, status: prev.status === 'Available' ? 'Occupied' : 'Available' } : null));
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-border shadow-md overflow-hidden">
      {/* Header controls bar */}
      <div className="p-4 sm:p-5 border-b border-border bg-surface-50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-navy flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-electric" />
            Interactive 3D WebGL Parking Lot Simulation
          </h4>
          <p className="text-xs text-text-muted mt-0.5">
            Click slots to inspect allocation. Click and drag on canvas to rotate 3D camera.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-border bg-white text-navy hover:bg-surface-100 flex items-center gap-1.5 shadow-2xs transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-blue-electric" />
            <span>Switch to {viewMode === '3d' ? '2D Grid' : '3D View'}</span>
          </button>
        </div>
      </div>

      {/* Main Canvas / Grid View */}
      <div className="relative">
        {viewMode === '3d' ? (
          <div
            ref={mountRef}
            className="w-full h-[400px] sm:h-[460px] bg-slate-900 cursor-grab active:cursor-grabbing relative"
          >
            <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-border text-[11px] text-navy font-medium shadow-sm pointer-events-none">
              Drag to Orbit Camera · Click Bay to Inspect
            </div>
          </div>
        ) : (
          <div className="p-6 bg-surface-100 min-h-[400px]">
            <div className="mb-4">
              <span className="text-xs font-bold uppercase text-navy tracking-wider flex items-center gap-1.5">
                <Bike className="w-4 h-4 text-blue-electric" />
                Zone A: Two-Wheeler Slots (S01 - S06 · ₹10/hr)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mt-2">
                {slots.slice(0, 6).map((slot) => (
                  <div
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                      selectedSlot?.id === slot.id
                        ? 'ring-2 ring-blue-electric bg-white shadow-md'
                        : 'bg-white hover:bg-surface-50 border-border'
                    }`}
                  >
                    <span className="text-xs font-bold text-navy block">{slot.id}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-1 ${
                        slot.status === 'Available'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : slot.status === 'Occupied'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {slot.status}
                    </span>
                    <span className="text-[10px] text-text-muted block mt-1">₹{slot.rate}/hr</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <span className="text-xs font-bold uppercase text-navy tracking-wider flex items-center gap-1.5">
                <Car className="w-4 h-4 text-blue-electric" />
                Zone B: Four-Wheeler Slots (S07 - S12 · ₹20/hr)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mt-2">
                {slots.slice(6, 12).map((slot) => (
                  <div
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                      selectedSlot?.id === slot.id
                        ? 'ring-2 ring-blue-electric bg-white shadow-md'
                        : 'bg-white hover:bg-surface-50 border-border'
                    }`}
                  >
                    <span className="text-xs font-bold text-navy block">{slot.id}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block mt-1 ${
                        slot.status === 'Available'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : slot.status === 'Occupied'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {slot.status}
                    </span>
                    <span className="text-[10px] text-text-muted block mt-1">₹{slot.rate}/hr</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Selected Slot Inspector Panel */}
      {selectedSlot && (
        <div className="p-4 sm:p-5 border-t border-border bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-electric font-bold text-base">
              {selectedSlot.id}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h5 className="text-sm font-bold text-navy">
                  Slot {selectedSlot.id} · {selectedSlot.type}
                </h5>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    selectedSlot.status === 'Available'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {selectedSlot.status}
                </span>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                Hourly Tariff: ₹{selectedSlot.rate}/hr
                {selectedSlot.vehicleNumber && ` · Vehicle: ${selectedSlot.vehicleNumber}`}
                {selectedSlot.driverName && ` · Driver: ${selectedSlot.driverName}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => toggleSlotStatus(selectedSlot.id)}
              className="px-3 py-1.5 rounded-xl border border-border bg-surface-100 hover:bg-surface-200 text-xs font-semibold text-navy transition-colors"
            >
              Toggle {selectedSlot.status === 'Available' ? 'Check-In' : 'Exit & Bill'}
            </button>
            <button
              onClick={() => setSelectedSlot(null)}
              className="px-3 py-1.5 rounded-xl border border-border text-xs font-semibold text-text-muted hover:text-navy transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
