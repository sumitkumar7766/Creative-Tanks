"use client";

import React, { useState, useRef, useEffect } from "react";

interface Card3DProps {
  children: React.ReactNode;
  className?: string;
  depth?: number;
  glowColor?: string;
}

export default function Card3D({
  children,
  className = "",
  depth = 12,
  glowColor = "rgba(255, 107, 53, 0.22)",
}: Card3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotX, setRotX] = useState(0);
  const [rotY, setRotY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [lightPos, setLightPos] = useState({ x: 50, y: 50 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    // Detect if device has primary touch input (e.g., mobile phone / tablet)
    const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    setIsTouchDevice(touch);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rX = ((y - centerY) / centerY) * -depth;
    const rY = ((x - centerX) / centerX) * depth;

    setRotX(rX);
    setRotY(rY);
    setLightPos({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
    });
  };

  const handleMouseEnter = () => {
    if (!isTouchDevice) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotX(0);
    setRotY(0);
  };

  return (
    <div
      style={{ perspective: isTouchDevice ? "none" : 1000 }}
      className="w-full transition-transform duration-200 ease-out h-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: isTouchDevice
            ? "none"
            : `rotateX(${rotX}deg) rotateY(${rotY}deg) ${
                isHovered ? "scale3d(1.02, 1.02, 1.02)" : "scale3d(1, 1, 1)"
              }`,
          transformStyle: isTouchDevice ? "flat" : "preserve-3d",
          transition: isHovered ? "transform 0.1s ease-out" : "transform 0.4s ease-out",
        }}
        className={`relative rounded-3xl overflow-hidden h-full ${className}`}
      >
        {/* Dynamic Sheen / Glare Layer on desktop hover */}
        {!isTouchDevice && isHovered && (
          <div
            className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${lightPos.x}% ${lightPos.y}%, ${glowColor} 0%, transparent 65%)`,
            }}
          />
        )}
        <div
          style={{ transform: isTouchDevice ? "none" : "translateZ(18px)" }}
          className="relative z-10 w-full h-full"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
