"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function TrophyScene3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    let width = container.clientWidth || 320;
    let height = container.clientHeight || 300;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.5, width < 480 ? 4.3 : 3.8);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Warm ambient & golden spotlight
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const goldSpot = new THREE.PointLight(0xffb703, 4.5, 10);
    goldSpot.position.set(2, 2.5, 2.5);
    scene.add(goldSpot);

    const orangeRim = new THREE.PointLight(0xff6b35, 3.5, 8);
    orangeRim.position.set(-2, -1, 1.5);
    scene.add(orangeRim);

    // Trophy Group
    const trophyGroup = new THREE.Group();
    scene.add(trophyGroup);

    // Materials
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.92,
      roughness: 0.15,
    });

    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x12151d,
      metalness: 0.8,
      roughness: 0.3,
    });

    const rimMat = new THREE.MeshBasicMaterial({ color: 0xff6b35 });

    // 1. Pedestal Base
    const baseCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.25, 32), pedestalMat);
    baseCyl.position.y = -0.9;
    trophyGroup.add(baseCyl);

    const baseRim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.02, 16, 64), rimMat);
    baseRim.position.y = -0.77;
    baseRim.rotation.x = Math.PI / 2;
    trophyGroup.add(baseRim);

    const midCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 0.2, 32), pedestalMat);
    midCyl.position.y = -0.68;
    trophyGroup.add(midCyl);

    // 2. Trophy Stem & Foot
    const footMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.12, 32), goldMat);
    footMesh.position.y = -0.52;
    trophyGroup.add(footMesh);

    const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.45, 32), goldMat);
    stemMesh.position.y = -0.28;
    trophyGroup.add(stemMesh);

    // 3. Trophy Main Cup
    const cupGeo = new THREE.CylinderGeometry(0.68, 0.28, 0.85, 32);
    const cupMesh = new THREE.Mesh(cupGeo, goldMat);
    cupMesh.position.y = 0.35;
    trophyGroup.add(cupMesh);

    const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 16, 64), goldMat);
    cupRim.position.y = 0.77;
    cupRim.rotation.x = Math.PI / 2;
    trophyGroup.add(cupRim);

    // 4. Handles (Torus arcs on left and right)
    const handleGeo = new THREE.TorusGeometry(0.35, 0.05, 16, 32, Math.PI * 1.2);

    const leftHandle = new THREE.Mesh(handleGeo, goldMat);
    leftHandle.position.set(-0.68, 0.35, 0);
    leftHandle.rotation.z = Math.PI * 0.4;
    trophyGroup.add(leftHandle);

    const rightHandle = new THREE.Mesh(handleGeo, goldMat);
    rightHandle.position.set(0.68, 0.35, 0);
    rightHandle.rotation.z = -Math.PI * 0.4;
    trophyGroup.add(rightHandle);

    // 5. Starburst particles around the trophy
    const starCount = 30;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 2.5;
      starPos[i * 3 + 1] = -0.2 + Math.random() * 1.5;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 1.8;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffd166,
      size: 0.04,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const starField = new THREE.Points(starGeo, starMat);
    trophyGroup.add(starField);

    // Interactive mouse / touch dragging
    let isDragging = false;
    let prevPointerX = 0;
    let dragRotation = 0;

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      prevPointerX = "touches" in e ? e.touches[0].clientX : e.clientX;
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const currentX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const deltaX = currentX - prevPointerX;
      dragRotation += deltaX * 0.01;
      prevPointerX = currentX;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener("mousedown", onPointerDown);
    container.addEventListener("touchstart", onPointerDown, { passive: true });
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onPointerMove, { passive: true });
    window.addEventListener("mouseup", onPointerUp);
    window.addEventListener("touchend", onPointerUp);

    // Animation & gentle rotation
    let frameId: number;
    const startTime = performance.now();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = (performance.now() - startTime) * 0.001;
      trophyGroup.rotation.y = dragRotation + Math.sin(t * 0.6) * 0.35;
      trophyGroup.position.y = Math.sin(t * 1.2) * 0.04;
      starField.rotation.y = t * 0.2;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.position.z = width < 480 ? 4.3 : 3.8;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      container.removeEventListener("mousedown", onPointerDown);
      container.removeEventListener("touchstart", onPointerDown);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("touchmove", onPointerMove);
      window.removeEventListener("mouseup", onPointerUp);
      window.removeEventListener("touchend", onPointerUp);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(frameId);
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ touchAction: "pan-y" }}
      className="relative w-full h-[240px] sm:h-[280px] lg:h-[300px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
    />
  );
}
