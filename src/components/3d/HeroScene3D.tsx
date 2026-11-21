"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HeroScene3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    let width = container.clientWidth || 360;
    let height = container.clientHeight || 420;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    // Dynamic camera distance: pull back slightly on narrow mobile screens so the model isn't clipped
    camera.position.set(0, 1.1, width < 640 ? 6.8 : 5.4);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // 2. Lighting (Cinematic rim & volcanic orange glow)
    const ambientLight = new THREE.AmbientLight(0x0e1015, 2.8);
    scene.add(ambientLight);

    const mainOrangeLight = new THREE.PointLight(0xff6b35, 4.5, 16);
    mainOrangeLight.position.set(2, 3, 3);
    scene.add(mainOrangeLight);

    const secondaryGoldLight = new THREE.PointLight(0xf59e0b, 2.8, 12);
    secondaryGoldLight.position.set(-3, -1, 2);
    scene.add(secondaryGoldLight);

    const bottomGlow = new THREE.PointLight(0xff4500, 3.5, 10);
    bottomGlow.position.set(0, -2.5, 1);
    scene.add(bottomGlow);

    // 3. Central Pivot for gentle floating
    const centralGroup = new THREE.Group();
    scene.add(centralGroup);

    // 4. Laptop Model (Constructed with sleek metallic procedural geometry)
    const laptopGroup = new THREE.Group();

    // Laptop Base
    const baseGeo = new THREE.BoxGeometry(2.4, 0.08, 1.6);
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x12151d,
      metalness: 0.88,
      roughness: 0.22,
    });
    const laptopBase = new THREE.Mesh(baseGeo, darkMetalMat);
    laptopBase.position.y = -0.4;
    laptopGroup.add(laptopBase);

    // Keyboard bed
    const kbBedGeo = new THREE.BoxGeometry(2.1, 0.01, 1.2);
    const kbBedMat = new THREE.MeshStandardMaterial({
      color: 0x08090d,
      roughness: 0.6,
    });
    const kbBed = new THREE.Mesh(kbBedGeo, kbBedMat);
    kbBed.position.set(0, -0.355, 0.05);
    laptopGroup.add(kbBed);

    // Trackpad with subtle orange rim
    const trackpadGeo = new THREE.BoxGeometry(0.7, 0.01, 0.45);
    const trackpadMat = new THREE.MeshStandardMaterial({
      color: 0x161922,
      roughness: 0.4,
    });
    const trackpad = new THREE.Mesh(trackpadGeo, trackpadMat);
    trackpad.position.set(0, -0.35, 0.45);
    laptopGroup.add(trackpad);

    // Laptop Screen Lid (Angled back 110 degrees)
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, -0.36, -0.78);

    const lidGeo = new THREE.BoxGeometry(2.4, 1.55, 0.06);
    const lid = new THREE.Mesh(lidGeo, darkMetalMat);
    lid.position.set(0, 0.77, 0);
    lidGroup.add(lid);

    // Screen Display Canvas Texture
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 1024;
    screenCanvas.height = 660;
    const ctx = screenCanvas.getContext("2d");
    if (ctx) {
      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 1024, 660);
      bgGrad.addColorStop(0, "#08090D");
      bgGrad.addColorStop(0.5, "#11141D");
      bgGrad.addColorStop(1, "#180B07");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1024, 660);

      // Grid lines
      ctx.strokeStyle = "rgba(255, 107, 53, 0.12)";
      ctx.lineWidth = 1;
      for (let x = 0; x < 1024; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 660);
        ctx.stroke();
      }
      for (let y = 0; y < 660; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1024, y);
        ctx.stroke();
      }

      // CT Glowing Logo & Text
      ctx.shadowColor = "#FF6B35";
      ctx.shadowBlur = 30;
      ctx.fillStyle = "#FF6B35";
      ctx.font = "bold 72px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CT", 512, 240);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 44px sans-serif";
      ctx.shadowBlur = 15;
      ctx.fillText("CREATIVE TANKS", 512, 310);

      ctx.fillStyle = "#FF6B35";
      ctx.font = "24px sans-serif";
      ctx.shadowBlur = 10;
      ctx.fillText("We Build. We Innovate. We Deliver.", 512, 360);

      // Status pill
      ctx.fillStyle = "rgba(255, 107, 53, 0.2)";
      ctx.beginPath();
      ctx.roundRect(380, 410, 264, 44, 22);
      ctx.fill();
      ctx.strokeStyle = "#FF6B35";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "18px sans-serif";
      ctx.shadowBlur = 0;
      ctx.fillText("⚡ NEXT-GEN DIGITAL AGENCY", 512, 438);
    }

    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.anisotropy = 8;
    const screenGeo = new THREE.PlaneGeometry(2.28, 1.45);
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0.77, 0.032);
    lidGroup.add(screenMesh);

    // Tilt lid back
    lidGroup.rotation.x = THREE.MathUtils.degToRad(-22);
    laptopGroup.add(lidGroup);

    // Initial slight angle for the laptop
    laptopGroup.rotation.y = THREE.MathUtils.degToRad(18);
    laptopGroup.rotation.x = THREE.MathUtils.degToRad(8);
    centralGroup.add(laptopGroup);

    // 5. Orbiting Neon Rings (Electric Orange & Amber)
    const ringGeo1 = new THREE.TorusGeometry(2.8, 0.02, 16, 120);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xff6b35 });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 2.3;
    ring1.rotation.y = Math.PI / 6;
    centralGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.2, 0.015, 16, 120);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = Math.PI / 1.7;
    ring2.rotation.y = -Math.PI / 4;
    centralGroup.add(ring2);

    // 6. Floating 3D Tech Tokens
    const tokenMaterials = [
      new THREE.MeshStandardMaterial({ color: 0x61dafb, metalness: 0.8, roughness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0xff6b35, metalness: 0.7, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0x47a248, metalness: 0.8, roughness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0xf7df1e, metalness: 0.6, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0x8b5cf6, metalness: 0.8, roughness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1 }),
    ];

    const tokens: THREE.Mesh[] = [];
    const tokenOffsets = [
      { x: -2.3, y: 1.3, z: 0.5, speed: 0.8, rotSpeed: 0.02 },
      { x: 2.3, y: 1.1, z: -0.4, speed: 0.6, rotSpeed: -0.015 },
      { x: -2.0, y: -0.8, z: 0.8, speed: 1.1, rotSpeed: 0.025 },
      { x: 2.1, y: -0.9, z: 0.4, speed: 0.7, rotSpeed: 0.018 },
      { x: -1.1, y: 1.9, z: -0.8, speed: 0.9, rotSpeed: -0.02 },
      { x: 1.5, y: 2.0, z: -0.5, speed: 0.5, rotSpeed: 0.015 },
    ];

    tokenOffsets.forEach((cfg, i) => {
      const geo = i % 2 === 0 ? new THREE.OctahedronGeometry(0.22, 0) : new THREE.IcosahedronGeometry(0.2, 0);
      const mesh = new THREE.Mesh(geo, tokenMaterials[i % tokenMaterials.length]);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      centralGroup.add(mesh);
      tokens.push(mesh);
    });

    // 7. Volcanic Ember Particles
    const particleCount = width < 640 ? 100 : 180;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      particleSpeeds[i] = 0.005 + Math.random() * 0.015;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xff6b35,
      size: 0.045,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // 8. Mouse & Touch parallax interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      targetX = (x / width - 0.5) * 2;
      targetY = (y / height - 0.5) * 2;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        const rect = container.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        targetX = (x / width - 0.5) * 2;
        targetY = (y / height - 0.5) * 2;
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    container.addEventListener("touchmove", handleTouchMove, { passive: true });

    // 9. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth camera / group parallax
      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      centralGroup.rotation.y = 0.2 * Math.sin(elapsedTime * 0.4) + mouseX * 0.4;
      centralGroup.rotation.x = 0.1 * Math.cos(elapsedTime * 0.5) - mouseY * 0.3;
      centralGroup.position.y = Math.sin(elapsedTime * 0.8) * 0.08;

      // Orbiting rings
      ring1.rotation.z = elapsedTime * 0.25;
      ring2.rotation.z = -elapsedTime * 0.2;

      // Floating tech tokens
      tokens.forEach((token, idx) => {
        const cfg = tokenOffsets[idx];
        token.rotation.x += cfg.rotSpeed;
        token.rotation.y += cfg.rotSpeed * 1.2;
        token.position.y = cfg.y + Math.sin(elapsedTime * cfg.speed + idx) * 0.12;
      });

      // Embers rising
      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3 + 1] += particleSpeeds[i];
        if (posArray[i * 3 + 1] > 4) {
          posArray[i * 3 + 1] = -4;
        }
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // 10. Resize handler
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.position.z = width < 640 ? 6.8 : 5.4;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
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
      className="relative w-full h-[360px] sm:h-[460px] lg:h-[560px] flex items-center justify-center pointer-events-auto cursor-grab active:cursor-grabbing select-none"
    />
  );
}
