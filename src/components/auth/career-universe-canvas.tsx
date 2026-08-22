"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Node3D {
  name: string;
  label: string;
  x: number;
  y: number;
  z: number;
  color: string;
  initials: string;
  size: number;
  type: "primary" | "secondary" | "company";
  tooltip: string;
  step: number;
}

interface CareerUniverseCanvasProps {
  mode?: "login" | "register";
}

export function CareerUniverseCanvas({ mode = "login" }: CareerUniverseCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Mouse parallax states
  const rotateX = useRef(0);
  const rotateY = useRef(0);
  const targetRotateX = useRef(0);
  const targetRotateY = useRef(0);

  // Cursor state
  const cursorX = useRef(0);
  const cursorY = useRef(0);
  const cursorActive = useRef(false);

  // Animation values
  const pulseTime = useRef(0);
  const activeStep = useRef(0);

  // React state for hover tooltips
  const [hoveredNode, setHoveredNode] = useState<Node3D | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const currentHoveredNodeName = useRef<string | null>(null);

  // Canvas dimensions
  const [dimensions, setDimensions] = useState({ width: 600, height: 600 });

  // Handle resizing
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Progressive onboarding step loop (Register mode only)
  useEffect(() => {
    if (mode !== "register") return;
    
    const interval = setInterval(() => {
      activeStep.current = (activeStep.current + 1) % 9; // Steps 0 to 8
    }, 2500);

    return () => clearInterval(interval);
  }, [mode]);

  // Main Canvas Render Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    // Define 18 spatial nodes
    const nodes: Node3D[] = [
      { name: "Student", label: "Student Node", x: -280, y: 220, z: -50, color: "#38bdf8", initials: "🎓", size: 28, type: "primary", step: 0, tooltip: "Your Career Journey Starts Here" },
      
      { name: "Skills", label: "Skills Hub", x: -250, y: 30, z: 80, color: "#22d3ee", initials: "⚡", size: 22, type: "secondary", step: 1, tooltip: "Identify and build the skills companies demand" },
      { name: "Profile", label: "Candidate Profile", x: -160, y: 140, z: -100, color: "#06b6d4", initials: "👤", size: 20, type: "secondary", step: 1, tooltip: "Create a strong profile that recruiters search for" },
      
      { name: "Projects", label: "Portfolio Projects", x: -120, y: 250, z: 50, color: "#8b5cf6", initials: "💻", size: 22, type: "secondary", step: 2, tooltip: "Build high-impact projects that prove your capabilities" },
      
      { name: "Resume", label: "AI Resume Builder", x: -60, y: -40, z: 120, color: "#a855f7", initials: "📄", size: 26, type: "primary", step: 3, tooltip: "AI-powered resume optimization and score scanner" },
      { name: "Roadmap", label: "Interactive Roadmap", x: -140, y: -150, z: -55, color: "#d946ef", initials: "🗺️", size: 20, type: "secondary", step: 3, tooltip: "Personalized step-by-step career path roadmap" },
      
      { name: "CareerEngine", label: "AI Career Engine", x: 0, y: 0, z: 0, color: "#a855f7", initials: "🤖", size: 36, type: "primary", step: 4, tooltip: "PlacementPilot AI Core Placement Intelligence Engine" },
      { name: "Analytics", label: "Readiness Analytics", x: 20, y: -200, z: -120, color: "#ec4899", initials: "📊", size: 20, type: "secondary", step: 4, tooltip: "Track placement readiness and real-time skill gaps" },
      
      { name: "JobMatch", label: "AI Job Matcher", x: 90, y: -120, z: 140, color: "#6366f1", initials: "🎯", size: 26, type: "primary", step: 5, tooltip: "Automated candidate-to-job matching pipelines" },
      
      { name: "Interview", label: "AI Mock Interviews", x: 130, y: 120, z: -80, color: "#3b82f6", initials: "🎙️", size: 26, type: "primary", step: 6, tooltip: "Practice technical and behavioral simulated interviews" },
      
      // Companies
      { name: "Google", label: "Google", x: 190, y: -240, z: 100, color: "#facc15", initials: "G", size: 18, type: "company", step: 7, tooltip: "Explore Google placement opportunities" },
      { name: "Microsoft", label: "Microsoft", x: 240, y: -170, z: 20, color: "#38bdf8", initials: "MS", size: 18, type: "company", step: 7, tooltip: "Explore Microsoft placement opportunities" },
      { name: "Amazon", label: "Amazon", x: 200, y: -90, z: -80, color: "#f97316", initials: "A", size: 18, type: "company", step: 7, tooltip: "Explore Amazon placement opportunities" },
      { name: "Adobe", label: "Adobe", x: 250, y: -20, z: -140, color: "#ef4444", initials: "Ad", size: 18, type: "company", step: 7, tooltip: "Explore Adobe placement opportunities" },
      { name: "TCS", label: "TCS", x: 200, y: 40, z: 120, color: "#1e3a8a", initials: "TCS", size: 18, type: "company", step: 7, tooltip: "Explore TCS placement opportunities" },
      { name: "IBM", label: "IBM", x: 240, y: 100, z: 30, color: "#0f62fe", initials: "IBM", size: 18, type: "company", step: 7, tooltip: "Explore IBM placement opportunities" },
      { name: "Accenture", label: "Accenture", x: 180, y: 170, z: -50, color: "#a200ff", initials: "Ac", size: 18, type: "company", step: 7, tooltip: "Explore Accenture placement opportunities" },
      
      // Final Placement Offer
      { name: "OfferLetter", label: "Offer Letter", x: 300, y: 210, z: 60, color: "#10b981", initials: "✉️", size: 30, type: "primary", step: 8, tooltip: "Launch your career with verified placement offers" },
    ];

    // Define Paths
    const paths = [
      { from: "Student", to: "Skills" },
      { from: "Student", to: "Profile" },
      { from: "Skills", to: "Projects" },
      { from: "Profile", to: "Resume" },
      { from: "Projects", to: "Resume" },
      { from: "Resume", to: "Roadmap" },
      { from: "Resume", to: "CareerEngine" },
      { from: "Roadmap", to: "CareerEngine" },
      { from: "CareerEngine", to: "Analytics" },
      { from: "CareerEngine", to: "JobMatch" },
      { from: "Analytics", to: "JobMatch" },
      { from: "JobMatch", to: "Interview" },
      
      // Company pathways
      { from: "JobMatch", to: "Google" },
      { from: "JobMatch", to: "Microsoft" },
      { from: "JobMatch", to: "Amazon" },
      { from: "JobMatch", to: "Adobe" },
      { from: "Interview", to: "TCS" },
      { from: "Interview", to: "IBM" },
      { from: "Interview", to: "Accenture" },
      
      // Offer pathways
      { from: "Google", to: "OfferLetter" },
      { from: "Microsoft", to: "OfferLetter" },
      { from: "Amazon", to: "OfferLetter" },
      { from: "Adobe", to: "OfferLetter" },
      { from: "TCS", to: "OfferLetter" },
      { from: "IBM", to: "OfferLetter" },
      { from: "Accenture", to: "OfferLetter" },
    ];

    // Particle Configuration
    interface FlowParticle {
      fromNode: string;
      toNode: string;
      t: number;
      speed: number;
      size: number;
      color: string;
    }

    const particles: FlowParticle[] = [];
    const maxParticles = 35;

    // Camera perspective fields
    const fov = 420;
    const cameraZ = 320;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      targetRotateY.current = (x / rect.width - 0.5) * 0.45;
      targetRotateX.current = (y / rect.height - 0.5) * 0.45;

      cursorX.current = x;
      cursorY.current = y;
      cursorActive.current = true;
    };

    const handleMouseLeave = () => {
      targetRotateX.current = 0;
      targetRotateY.current = 0;
      cursorActive.current = false;
      
      if (currentHoveredNodeName.current !== null) {
        currentHoveredNodeName.current = null;
        setHoveredNode(null);
        setTooltipPos(null);
      }
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    // Animation Loop
    const draw = () => {
      ctx.fillStyle = "#050816";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      pulseTime.current += 0.012;
      const currentActiveStep = activeStep.current;

      // Smooth camera interpolation
      rotateX.current += (targetRotateX.current - rotateX.current) * 0.06;
      rotateY.current += (targetRotateY.current - rotateY.current) * 0.06;

      const cosY = Math.cos(rotateY.current);
      const sinY = Math.sin(rotateY.current);
      const cosX = Math.cos(rotateX.current);
      const sinX = Math.sin(rotateX.current);

      // Coordinate transformation and projection function
      const transformAndProject = (node: { x: number; y: number; z: number }) => {
        // Floating motion bounce (slower and more organic)
        const floatOffset = Math.sin(pulseTime.current + node.x * 0.015) * 10;
        const currentY = node.y + floatOffset;

        // Apply yaw rotation (rotate around Y axis)
        let x1 = node.x * cosY - node.z * sinY;
        let z1 = node.x * sinY + node.z * cosY;

        // Apply pitch rotation (rotate around X axis)
        let y2 = currentY * cosX - z1 * sinX;
        let z2 = currentY * sinX + z1 * cosX;

        // Perspective scaling
        const scale = fov / (fov + z2 + cameraZ);
        const screenX = x1 * scale + canvas.width / 2;
        const screenY = y2 * scale + canvas.height / 2;

        return { x: screenX, y: screenY, z: z2, scale };
      };

      // Project all nodes
      const projectedNodesMap = new Map<string, { x: number; y: number; z: number; scale: number; nodeRef: Node3D; isActive: boolean }>();
      nodes.forEach((n) => {
        const proj = transformAndProject(n);
        const isActive = mode === "login" || n.step <= currentActiveStep;
        projectedNodesMap.set(n.name, { ...proj, nodeRef: n, isActive });
      });

      // 1. Ambient volumetric lighting fog
      ctx.save();
      const fogGrad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        100,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width / 1.3
      );
      fogGrad.addColorStop(0, "rgba(22, 16, 52, 0.22)");
      fogGrad.addColorStop(0.5, "rgba(10, 15, 38, 0.08)");
      fogGrad.addColorStop(1, "rgba(5, 8, 22, 0)");
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      // 2. Draw central Core AI Orb
      const orbNode = projectedNodesMap.get("CareerEngine");
      if (orbNode) {
        const orbScale = Math.sin(pulseTime.current * 1.2) * 0.05 + 1;
        const orbSize = (orbNode.nodeRef.size + 15) * orbScale;
        
        ctx.save();
        ctx.shadowColor = "rgba(168, 85, 247, 0.3)";
        ctx.shadowBlur = 45;
        const orbGrad = ctx.createRadialGradient(
          orbNode.x,
          orbNode.y,
          0,
          orbNode.x,
          orbNode.y,
          orbSize * orbNode.scale
        );
        orbGrad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
        orbGrad.addColorStop(0.2, "rgba(168, 85, 247, 0.75)");
        orbGrad.addColorStop(0.6, "rgba(56, 189, 248, 0.25)");
        orbGrad.addColorStop(1, "rgba(11, 17, 32, 0)");
        
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(orbNode.x, orbNode.y, orbSize * orbNode.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Core orbital rings
        ctx.save();
        ctx.strokeStyle = "rgba(168, 85, 247, 0.12)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          orbNode.x,
          orbNode.y,
          orbSize * 1.9 * orbNode.scale,
          orbSize * 0.9 * orbNode.scale,
          pulseTime.current * 0.15,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        
        ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
        ctx.beginPath();
        ctx.ellipse(
          orbNode.x,
          orbNode.y,
          orbSize * 1.2 * orbNode.scale,
          orbSize * 1.8 * orbNode.scale,
          -pulseTime.current * 0.1,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }

      // 3. Render connection paths (active and inactive)
      ctx.save();
      paths.forEach(({ from, to }) => {
        const fromProj = projectedNodesMap.get(from);
        const toProj = projectedNodesMap.get(to);

        if (fromProj && toProj) {
          const isPathActive = fromProj.isActive && toProj.isActive;

          if (isPathActive) {
            // Active pathway: Glowing neon gradients
            const grad = ctx.createLinearGradient(fromProj.x, fromProj.y, toProj.x, toProj.y);
            grad.addColorStop(0, fromProj.nodeRef.color + "55"); // 33% opacity
            grad.addColorStop(0.5, "rgba(168, 85, 247, 0.2)");
            grad.addColorStop(1, toProj.nodeRef.color + "55");
            
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.3 * ((fromProj.scale + toProj.scale) / 2);
          } else {
            // Inactive pathway: Very dim gray lines
            ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
            ctx.lineWidth = 0.8 * ((fromProj.scale + toProj.scale) / 2);
          }

          ctx.beginPath();
          ctx.moveTo(fromProj.x, fromProj.y);
          ctx.lineTo(toProj.x, toProj.y);
          ctx.stroke();
        }
      });
      ctx.restore();

      // 4. Update and spawn particles along active paths
      // Dynamic spawning based on active steps
      const activePaths = paths.filter(({ from, to }) => {
        const fromP = projectedNodesMap.get(from);
        const toP = projectedNodesMap.get(to);
        return fromP?.isActive && toP?.isActive;
      });

      if (activePaths.length > 0) {
        // Top up particles list if below max
        while (particles.length < maxParticles) {
          const path = activePaths[Math.floor(Math.random() * activePaths.length)];
          particles.push({
            fromNode: path.from,
            toNode: path.to,
            t: 0,
            speed: 0.003 + Math.random() * 0.006,
            size: 1.2 + Math.random() * 1.8,
            color: Math.random() > 0.5 ? "#38bdf8" : "#a855f7",
          });
        }
      }

      ctx.save();
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const fromProj = projectedNodesMap.get(p.fromNode);
        const toProj = projectedNodesMap.get(p.toNode);

        // Remove particle if its path became inactive
        const pathStillActive = fromProj?.isActive && toProj?.isActive;
        if (!pathStillActive) {
          particles.splice(i, 1);
          continue;
        }

        if (fromProj && toProj) {
          p.t += p.speed;
          if (p.t >= 1) {
            // Reset particle on another random active path
            if (activePaths.length > 0) {
              const nextPath = activePaths[Math.floor(Math.random() * activePaths.length)];
              p.fromNode = nextPath.from;
              p.toNode = nextPath.to;
              p.t = 0;
              p.speed = 0.003 + Math.random() * 0.006;
            } else {
              particles.splice(i, 1);
              continue;
            }
          }

          // Compute particle coords
          const cx = fromProj.nodeRef.x + (toProj.nodeRef.x - fromProj.nodeRef.x) * p.t;
          const cy = fromProj.nodeRef.y + (toProj.nodeRef.y - fromProj.nodeRef.y) * p.t;
          const cz = fromProj.nodeRef.z + (toProj.nodeRef.z - fromProj.nodeRef.z) * p.t;
          const proj = transformAndProject({ x: cx, y: cy, z: cz });

          // Render particle
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, p.size * proj.scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 5. Render nodes with depth sorting
      const sortedNodes = Array.from(projectedNodesMap.values()).sort((a, b) => b.z - a.z);

      let foundHoveredNode: Node3D | null = null;
      let foundHoveredPos: { x: number; y: number } | null = null;

      for (const { x, y, scale, nodeRef, isActive } of sortedNodes) {
        const size = nodeRef.size * scale;

        // Hover detection on active nodes
        let isHovered = false;
        if (cursorActive.current && isActive && !foundHoveredNode) {
          const dx = cursorX.current - x;
          const dy = cursorY.current - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < size * 1.6) {
            isHovered = true;
            foundHoveredNode = nodeRef;
            foundHoveredPos = { x, y };
          }
        }

        ctx.save();

        if (isActive) {
          // ACTIVE STYLING: Concentric glowing glass circles
          const nodePulse = Math.sin(pulseTime.current * 2 + nodeRef.x) * 0.04;
          const currentSize = size * (1 + (isHovered ? 0.08 : nodePulse));

          // Draw outer neon glow ring
          ctx.shadowColor = nodeRef.color;
          ctx.shadowBlur = isHovered ? 26 : 14;
          ctx.strokeStyle = isHovered ? "#ffffff" : nodeRef.color + "b3"; // 70% opacity
          ctx.lineWidth = isHovered ? 2 : 1.5;
          ctx.fillStyle = "rgba(11, 17, 32, 0.88)"; // Deep dark glass center

          ctx.beginPath();
          ctx.arc(x, y, currentSize, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Draw inner highlight ring (depth effect)
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, currentSize - 3, 0, Math.PI * 2);
          ctx.stroke();

          // Draw node icon/initials
          ctx.fillStyle = "#ffffff";
          ctx.font = `semibold ${Math.max(10, 11 * scale)}px var(--font-sans)`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(nodeRef.initials, x, y + (nodeRef.initials.length > 2 ? 0.5 : 0));

          // Draw small text label directly underneath nodes (only for primary nodes to avoid clutter)
          if (nodeRef.type === "primary") {
            ctx.fillStyle = isHovered ? "#ffffff" : "rgba(148, 163, 184, 0.85)";
            ctx.font = `bold ${Math.max(8, 9 * scale)}px var(--font-heading)`;
            ctx.textAlign = "center";
            ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
            ctx.shadowBlur = 4;
            ctx.fillText(nodeRef.label, x, y + currentSize + 15);
          }
        } else {
          // INACTIVE STYLING: Dimmed, grayed out circles
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
          ctx.fillStyle = "rgba(20, 24, 38, 0.2)";
          ctx.lineWidth = 1;

          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Dimmed text symbol
          ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
          ctx.font = `${10 * scale}px var(--font-sans)`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(nodeRef.initials, x, y);
        }

        ctx.restore();
      }

      // Update state outside rendering triggers to avoid react lag
      if (currentHoveredNodeName.current !== (foundHoveredNode?.name || null)) {
        currentHoveredNodeName.current = foundHoveredNode?.name || null;
        setHoveredNode(foundHoveredNode);
        setTooltipPos(foundHoveredPos);
      } else if (foundHoveredNode && foundHoveredPos) {
        setTooltipPos(foundHoveredPos);
      }

      // 6. Dynamic cursor-responsive background lighting
      if (cursorActive.current) {
        ctx.save();
        const cursorGrad = ctx.createRadialGradient(
          cursorX.current,
          cursorY.current,
          0,
          cursorX.current,
          cursorY.current,
          130
        );
        cursorGrad.addColorStop(0, "rgba(56, 189, 248, 0.06)");
        cursorGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = cursorGrad;
        ctx.beginPath();
        ctx.arc(cursorX.current, cursorY.current, 130, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [dimensions, mode]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden bg-[#050816]">
      {/* Mesh gradients & background dots grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <div className="absolute inset-0 bg-radial-gradient(circle_at_center,transparent_20%,rgba(5,8,22,0.92)) pointer-events-none" />
      
      {/* HTML Overlay Tooltips for Crisp, Accessible Rendering */}
      <AnimatePresence>
        {hoveredNode && tooltipPos && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -5 }}
            transition={{ duration: 0.15 }}
            style={{
              position: "absolute",
              left: tooltipPos.x,
              top: tooltipPos.y,
              transform: "translate(-50%, -100%)",
              marginTop: "-16px",
              pointerEvents: "none",
              zIndex: 50,
            }}
          >
            <div className="bg-[#0B1120]/95 border border-white/10 backdrop-blur-xl px-4 py-2.5 rounded-xl shadow-[0_12px_32px_rgba(0,0,0,0.6)] text-center relative max-w-xs whitespace-nowrap min-w-[200px]">
              <div
                className="text-[9px] font-bold tracking-widest uppercase mb-0.5"
                style={{ color: hoveredNode.color }}
              >
                {hoveredNode.label}
              </div>
              <div className="text-xs text-slate-200 font-medium">{hoveredNode.tooltip}</div>
              
              {/* Tooltip downward caret */}
              <div className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#0B1120] border-r border-b border-white/10 rotate-45" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="block w-full h-full cursor-crosshair relative z-10"
      />
    </div>
  );
}
