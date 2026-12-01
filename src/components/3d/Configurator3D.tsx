"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface Configurator3DProps {
  service: string;
  hasAuth: boolean;
  hasDb: boolean;
  hasAi: boolean;
  hasPayment: boolean;
  hasAdmin: boolean;
}

export default function Configurator3D({
  service,
  hasAuth,
  hasDb,
  hasAi,
  hasPayment,
  hasAdmin,
}: Configurator3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<{
    dbMesh?: THREE.Mesh;
    authMesh?: THREE.Mesh;
    aiMesh?: THREE.Mesh;
    adminMesh?: THREE.Mesh;
    coreMesh?: THREE.Mesh;
  }>({});

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(2.8, 2.2, 4.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x161922, 2.5);
    scene.add(ambientLight);

    const orangeLight = new THREE.PointLight(0xff6b35, 4, 12);
    orangeLight.position.set(3, 4, 3);
    scene.add(orangeLight);

    const cyanLight = new THREE.PointLight(0x38bdf8, 2.5, 10);
    cyanLight.position.set(-3, 1, -2);
    scene.add(cyanLight);

    // Root Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Materials
    const darkPlateMat = new THREE.MeshStandardMaterial({
      color: 0x12151d,
      metalness: 0.85,
      roughness: 0.25,
    });
    const orangeCircuitMat = new THREE.MeshBasicMaterial({ color: 0xff6b35 });
    const blueNeonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const greenNeonMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const purpleNeonMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });

    // 1. Foundation Base Plate
    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.2, 32), darkPlateMat);
    basePlate.position.y = -1.2;
    rootGroup.add(basePlate);

    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.02, 16, 64), orangeCircuitMat);
    baseRing.position.y = -1.1;
    baseRing.rotation.x = Math.PI / 2;
    rootGroup.add(baseRing);

    // 2. Central Computing Core
    const coreMesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), darkPlateMat);
    coreMesh.position.y = -0.4;
    rootGroup.add(coreMesh);
    layersRef.current.coreMesh = coreMesh;

    // Core Wireframe outline
    const wireGeo = new THREE.WireframeGeometry(new THREE.BoxGeometry(0.85, 0.85, 0.85));
    const wireMat = new THREE.LineBasicMaterial({ color: 0xff6b35, linewidth: 2 });
    const coreWire = new THREE.LineSegments(wireGeo, wireMat);
    coreWire.position.y = -0.4;
    rootGroup.add(coreWire);

    // 3. Database Layer (Cylindrical stack)
    const dbMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 24), darkPlateMat);
    dbMesh.position.y = -0.85;
    rootGroup.add(dbMesh);
    const dbRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.02, 16, 32), greenNeonMat);
    dbRing.position.y = -0.85;
    dbRing.rotation.x = Math.PI / 2;
    dbMesh.add(dbRing);
    layersRef.current.dbMesh = dbMesh;

    // 4. Security / Auth Shield Ring
    const authMesh = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.035, 16, 48), blueNeonMat);
    authMesh.position.y = -0.4;
    authMesh.rotation.x = Math.PI / 2;
    rootGroup.add(authMesh);
    layersRef.current.authMesh = authMesh;

    // 5. AI Neural Rings
    const aiMesh = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.03, 16, 36), purpleNeonMat);
    aiMesh.position.y = 0.35;
    aiMesh.rotation.x = Math.PI / 3;
    rootGroup.add(aiMesh);
    layersRef.current.aiMesh = aiMesh;

    // 6. Admin Control Cube
    const adminMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), darkPlateMat);
    adminMesh.position.y = 0.85;
    rootGroup.add(adminMesh);
    const adminRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 16, 32), orangeCircuitMat);
    adminMesh.add(adminRing);
    layersRef.current.adminMesh = adminMesh;

    // Animation Loop
    let frameId: number;
    const startTime = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = (performance.now() - startTime) * 0.001;

      rootGroup.rotation.y = t * 0.4;

      if (layersRef.current.coreMesh) {
        layersRef.current.coreMesh.rotation.y = t * 0.6;
        layersRef.current.coreMesh.rotation.x = Math.sin(t * 0.8) * 0.2;
      }
      if (layersRef.current.aiMesh) {
        layersRef.current.aiMesh.rotation.z = t * 1.2;
        layersRef.current.aiMesh.rotation.x = Math.PI / 3 + Math.sin(t) * 0.2;
      }
      if (layersRef.current.adminMesh) {
        layersRef.current.adminMesh.rotation.y = -t * 0.8;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(frameId);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // React to prop changes (toggle visibility of nodes)
  useEffect(() => {
    if (layersRef.current.authMesh) layersRef.current.authMesh.visible = hasAuth;
    if (layersRef.current.dbMesh) layersRef.current.dbMesh.visible = hasDb;
    if (layersRef.current.aiMesh) layersRef.current.aiMesh.visible = hasAi;
    if (layersRef.current.adminMesh) layersRef.current.adminMesh.visible = hasAdmin;
  }, [hasAuth, hasDb, hasAi, hasAdmin, hasPayment]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[320px] flex items-center justify-center pointer-events-none"
    />
  );
}
