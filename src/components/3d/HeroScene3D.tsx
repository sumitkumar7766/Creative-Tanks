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
    camera.position.set(0, 1.15, width < 640 ? 6.8 : 5.3);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.45;
    container.appendChild(renderer.domElement);

    // 2. Enhanced 3D Studio + Volcanic Rim Lighting
    const hemiLight = new THREE.HemisphereLight(0xffeedd, 0x1e2436, 1.8);
    scene.add(hemiLight);

    const ambientLight = new THREE.AmbientLight(0x2a3042, 2.2);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-5, 3, -3);
    scene.add(rimLight);

    const mainOrangeLight = new THREE.PointLight(0xff6b35, 6, 16);
    mainOrangeLight.position.set(2.2, 2.5, 3.2);
    scene.add(mainOrangeLight);

    const secondaryGoldLight = new THREE.PointLight(0xf59e0b, 4, 14);
    secondaryGoldLight.position.set(-3, -0.5, 2.5);
    scene.add(secondaryGoldLight);

    const bottomGlow = new THREE.PointLight(0xff5514, 5, 10);
    bottomGlow.position.set(0, -1.8, 1.2);
    scene.add(bottomGlow);

    // 3. Central Pivot for floating & parallax
    const centralGroup = new THREE.Group();
    scene.add(centralGroup);

    // 4. Glowing 3D Energy Pedestal beneath the laptop
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -1.05, 0);

    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x1c2130,
      metalness: 0.85,
      roughness: 0.25,
    });
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.85, 0.18, 48), pedMat);
    pedestalGroup.add(pedBase);

    const pedRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.025, 16, 80),
      new THREE.MeshBasicMaterial({ color: 0xff6b35 })
    );
    pedRing1.rotation.x = Math.PI / 2;
    pedRing1.position.y = 0.09;
    pedestalGroup.add(pedRing1);

    const pedRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.2, 0.015, 16, 64),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    pedRing2.rotation.x = Math.PI / 2;
    pedRing2.position.y = 0.1;
    pedestalGroup.add(pedRing2);

    centralGroup.add(pedestalGroup);

    // 5. Laptop Model (Brushed Titanium + Glowing Backlit Keyboard & Rim)
    const laptopGroup = new THREE.Group();

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x2e3548,
      metalness: 0.78,
      roughness: 0.22,
    });

    const darkDeckMat = new THREE.MeshStandardMaterial({
      color: 0x161a24,
      metalness: 0.6,
      roughness: 0.4,
    });

    // Laptop Base
    const baseGeo = new THREE.BoxGeometry(2.45, 0.09, 1.65);
    const laptopBase = new THREE.Mesh(baseGeo, titaniumMat);
    laptopBase.position.y = -0.4;
    laptopGroup.add(laptopBase);

    // Glowing orange accent strip on front edge of laptop
    const frontStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.46, 0.02, 0.02),
      new THREE.MeshBasicMaterial({ color: 0xff6b35 })
    );
    frontStrip.position.set(0, -0.4, 0.825);
    laptopGroup.add(frontStrip);

    // Keyboard bed
    const kbBed = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.015, 1.05), darkDeckMat);
    kbBed.position.set(0, -0.352, -0.05);
    laptopGroup.add(kbBed);

    // Backlit keyboard glow grid
    const kbGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.05, 0.95),
      new THREE.MeshBasicMaterial({
        color: 0xff6b35,
        transparent: true,
        opacity: 0.22,
      })
    );
    kbGlow.rotation.x = -Math.PI / 2;
    kbGlow.position.set(0, -0.343, -0.05);
    laptopGroup.add(kbGlow);

    // Trackpad with subtle illuminated border
    const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.012, 0.45), titaniumMat);
    trackpad.position.set(0, -0.35, 0.52);
    laptopGroup.add(trackpad);

    // Laptop Screen Lid
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, -0.36, -0.8);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.58, 0.07), titaniumMat);
    lid.position.set(0, 0.79, 0);
    lidGroup.add(lid);

    // Screen Display Canvas Texture
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 1024;
    screenCanvas.height = 660;
    const ctx = screenCanvas.getContext("2d");
    if (ctx) {
      const bgGrad = ctx.createLinearGradient(0, 0, 1024, 660);
      bgGrad.addColorStop(0, "#0A0C12");
      bgGrad.addColorStop(0.5, "#141824");
      bgGrad.addColorStop(1, "#220E08");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1024, 660);

      // Grid lines
      ctx.strokeStyle = "rgba(255, 107, 53, 0.16)";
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
      ctx.shadowBlur = 35;
      ctx.fillStyle = "#FF6B35";
      ctx.font = "bold 80px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CT", 512, 240);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 46px sans-serif";
      ctx.shadowBlur = 18;
      ctx.fillText("CREATIVE TANKS", 512, 310);

      ctx.fillStyle = "#FF8C5A";
      ctx.font = "24px sans-serif";
      ctx.shadowBlur = 10;
      ctx.fillText("We Build. We Innovate. We Deliver.", 512, 360);

      // Status pill
      ctx.fillStyle = "rgba(255, 107, 53, 0.25)";
      ctx.beginPath();
      ctx.roundRect(370, 410, 284, 46, 23);
      ctx.fill();
      ctx.strokeStyle = "#FF6B35";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 18px sans-serif";
      ctx.shadowBlur = 0;
      ctx.fillText("⚡ NEXT-GEN DIGITAL AGENCY", 512, 439);
    }

    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.anisotropy = 8;
    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.32, 1.46),
      new THREE.MeshBasicMaterial({ map: screenTexture })
    );
    screenMesh.position.set(0, 0.79, 0.038);
    lidGroup.add(screenMesh);

    lidGroup.rotation.x = THREE.MathUtils.degToRad(-20);
    laptopGroup.add(lidGroup);

    laptopGroup.rotation.y = THREE.MathUtils.degToRad(18);
    laptopGroup.rotation.x = THREE.MathUtils.degToRad(8);
    centralGroup.add(laptopGroup);

    // 6. Orbiting Neon Rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.025, 16, 120),
      new THREE.MeshBasicMaterial({ color: 0xff6b35 })
    );
    ring1.rotation.x = Math.PI / 2.3;
    ring1.rotation.y = Math.PI / 6;
    centralGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.018, 16, 120),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    ring2.rotation.x = Math.PI / 1.7;
    ring2.rotation.y = -Math.PI / 4;
    centralGroup.add(ring2);

    // 7. Bright, Emissive Floating 3D Tech Tokens
    const tokenConfigs = [
      { color: 0x61dafb, x: -2.25, y: 1.25, z: 0.6, speed: 0.9, rotSpeed: 0.022 },
      { color: 0xff6b35, x: 2.25, y: 1.15, z: -0.3, speed: 0.7, rotSpeed: -0.018 },
      { color: 0x4ade80, x: -1.95, y: -0.65, z: 0.85, speed: 1.1, rotSpeed: 0.025 },
      { color: 0xfacc15, x: 2.1, y: -0.75, z: 0.5, speed: 0.8, rotSpeed: 0.02 },
      { color: 0xa855f7, x: -1.15, y: 1.85, z: -0.6, speed: 0.95, rotSpeed: -0.022 },
      { color: 0x38bdf8, x: 1.45, y: 1.9, z: -0.4, speed: 0.6, rotSpeed: 0.016 },
    ];

    const tokens: THREE.Mesh[] = [];
    tokenConfigs.forEach((cfg, i) => {
      const geo =
        i % 2 === 0
          ? new THREE.OctahedronGeometry(0.24, 0)
          : new THREE.IcosahedronGeometry(0.22, 0);
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.35,
        metalness: 0.6,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);

      // Add crisp wireframe edges to each 3D token for extra depth
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
      );
      mesh.add(wire);

      centralGroup.add(mesh);
      tokens.push(mesh);
    });

    // 8. Volcanic Ember Particles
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
      size: 0.05,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // 9. Mouse & Touch parallax interaction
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

    // 10. Animation Loop
    let animationFrameId: number;
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTime) * 0.001;

      mouseX += (targetX - mouseX) * 0.05;
      mouseY += (targetY - mouseY) * 0.05;

      centralGroup.rotation.y = 0.22 * Math.sin(elapsedTime * 0.45) + mouseX * 0.45;
      centralGroup.rotation.x = 0.1 * Math.cos(elapsedTime * 0.5) - mouseY * 0.3;
      centralGroup.position.y = Math.sin(elapsedTime * 0.85) * 0.09;

      ring1.rotation.z = elapsedTime * 0.25;
      ring2.rotation.z = -elapsedTime * 0.2;

      tokens.forEach((token, idx) => {
        const cfg = tokenConfigs[idx];
        token.rotation.x += cfg.rotSpeed;
        token.rotation.y += cfg.rotSpeed * 1.25;
        token.position.y = cfg.y + Math.sin(elapsedTime * cfg.speed + idx) * 0.14;
      });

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

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.position.z = width < 640 ? 6.8 : 5.3;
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
