"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function BackgroundCanvas3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanupFn: (() => void) | undefined;

    const init = () => {
      if (cancelled) return;
      const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 80 : 180;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
    camera.position.z = 400;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    // Particle field
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount);

    const orangeColor = new THREE.Color(0xff6b35);
    const amberColor = new THREE.Color(0xf59e0b);
    const darkOrangeColor = new THREE.Color(0x8a320c);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 1200;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 1000;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 600;

      const pick = Math.random();
      const chosenColor = pick > 0.6 ? orangeColor : pick > 0.3 ? amberColor : darkOrangeColor;
      colors[i * 3] = chosenColor.r;
      colors[i * 3 + 1] = chosenColor.g;
      colors[i * 3 + 2] = chosenColor.b;

      velocities[i] = 0.2 + Math.random() * 0.5;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isMobile ? 2.5 : 3.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    let animationId: number;
    let scrollY = 0;

    const handleScroll = () => {
      scrollY = window.scrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const posArray = geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3 + 1] += velocities[i];
        if (posArray[i * 3 + 1] > 500) {
          posArray[i * 3 + 1] = -500;
          posArray[i * 3] = (Math.random() - 0.5) * 1200;
        }
      }
      geometry.attributes.position.needsUpdate = true;

      // Subtle parallax reaction to scroll
      particles.rotation.y = scrollY * 0.0002;
      particles.rotation.x = scrollY * 0.0001;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

      window.addEventListener("resize", handleResize);

      cleanupFn = () => {
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleResize);
        cancelAnimationFrame(animationId);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = win.requestIdleCallback
      ? win.requestIdleCallback(init, { timeout: 300 })
      : window.setTimeout(init, 100);

    return () => {
      cancelled = true;
      if (win.cancelIdleCallback) win.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
      cleanupFn?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ touchAction: "none" }}
      className="fixed inset-0 pointer-events-none z-0 opacity-60"
    />
  );
}
