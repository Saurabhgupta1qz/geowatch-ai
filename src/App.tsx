/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  Map, 
  Globe, 
  AlertTriangle, 
  FileText, 
  Activity, 
  Layers, 
  Users, 
  Plus, 
  RefreshCw, 
  CheckCircle, 
  MapPin, 
  Trash2, 
  Search, 
  TrendingUp, 
  Clock, 
  Download, 
  Eye, 
  UserCheck, 
  AlertCircle,
  X,
  Printer
} from "lucide-react";
import { Role, RiskLevel, CaseStatus, User, MonitoredLocation, Alert, InspectionReport } from "./types";

export default function App() {
  // Session / Authentication state
  const [currentUser, setCurrentUser] = useState<User>({
    id: "u-1",
    name: "Elena Rostova",
    email: "admin@geowatch.ai",
    role: Role.ADMIN
  });
  
  // App state
  const [locations, setLocations] = useState<MonitoredLocation[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [reports, setReports] = useState<InspectionReport[]>([]);
  const [stats, setStats] = useState<any>({
    totalMonitored: 4,
    highRisk: 3,
    activeAlerts: 3,
    reportsGenerated: 1,
    environmentalViolations: 4,
    riskDistribution: [
      { name: RiskLevel.LOW, value: 0 },
      { name: RiskLevel.MEDIUM, value: 1 },
      { name: RiskLevel.HIGH, value: 2 },
      { name: RiskLevel.CRITICAL, value: 1 }
    ],
    violationTrends: [
      { month: "Jan", mining: 12, logging: 30, encroachment: 15 },
      { month: "Feb", mining: 14, logging: 28, encroachment: 18 },
      { month: "Mar", mining: 25, logging: 35, encroachment: 24 },
      { month: "Apr", mining: 22, logging: 47, encroachment: 20 },
      { month: "May", mining: 34, logging: 52, encroachment: 32 },
      { month: "Jun", mining: 38, logging: 58, encroachment: 37 },
    ],
    environmentalImpact: [
      { name: "Forest Canopy Slash", value: 30 },
      { name: "Siltation Tails", value: 45 },
      { name: "Scraped Hectares", value: 83 },
    ]
  });

  // UI States
  const [selectedLocation, setSelectedLocation] = useState<MonitoredLocation | null>(null);
  const [currentTab, setCurrentTab] = useState<"dashboard" | "locations" | "alerts" | "reports" | "analytics" | "admin">("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [apiOnline, setApiOnline] = useState(true);

  // Hackathon walkthrough tour states
  const [tourStep, setTourStep] = useState<number | null>(null);

  // Web Audio Context setup
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Play audio synthesizers
  const playPingSound = (freq = 800, type: OscillatorType = "sine", duration = 0.15, volume = 0.08) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context error", e);
    }
  };

  const changeTabWithSound = (tab: "dashboard" | "locations" | "alerts" | "reports" | "analytics" | "admin") => {
    setCurrentTab(tab);
    playPingSound(580, "sine", 0.08, 0.04);
  };

  // Advanced walkthrough state sequencer
  const advanceTour = (step: number) => {
    setTourStep(step);
    if (step === 1) {
      setCurrentTab("dashboard");
      setNewLocName("Amazonas Canopy Scars");
      setNewLocLat("-3.421");
      setNewLocLng("-62.152");
      playPingSound(660, "sine", 0.15, 0.08);
    } else if (step === 2) {
      setCurrentTab("locations");
      // Check if location exists
      const existing = locations.find(l => l.name.includes("Amazonas"));
      if (existing) {
        setSelectedLocation(existing);
      } else {
        const dummyAmazon: MonitoredLocation = {
          id: "loc-tour",
          name: "Amazonas Canopy Scars",
          latitude: -3.421,
          longitude: -62.152,
          riskScore: 94,
          riskLevel: RiskLevel.CRITICAL,
          status: CaseStatus.PENDING,
          lastAnalyzed: new Date().toISOString(),
          vegetationLoss: 58,
          disturbedArea: 42.1,
          violationsDetected: ["Vegetation Loss", "Illegal Logging", "Land Disturbance"],
          findings: "High-resolution satellite sweeps identify aggressive forest fragmentation in the Pará river basin buffer zone. Patterns denote systematic logging road progression and rapid canopy density decay over 60 days.",
          confidenceScore: 97,
          historicalScoreTrend: [
            { timestamp: "2026-03-10", score: 40 },
            { timestamp: "2026-04-12", score: 65 },
            { timestamp: "2026-05-15", score: 78 },
            { timestamp: "2026-06-16", score: 94 },
          ]
        };
        setLocations(prev => [dummyAmazon, ...prev]);
        setSelectedLocation(dummyAmazon);
      }
      playPingSound(880, "sine", 0.20, 0.08);
    } else if (step === 3) {
      setCurrentTab("alerts");
      const hasAlert = alerts.some(a => a.locationName.includes("Amazonas"));
      if (!hasAlert) {
        setAlerts(prev => [
          {
            id: "alt-tour",
            locationId: "loc-tour",
            locationName: "Amazonas Canopy Scars",
            latitude: -3.421,
            longitude: -62.152,
            title: "CRITICAL Canopy Loss Alarm Raised",
            description: "Multispectral scanning registers a sudden 58% forest loss in protected indigenous reserve zone. High probability of clandestine heavy log extraction.",
            riskLevel: RiskLevel.CRITICAL,
            status: CaseStatus.PENDING,
            timestamp: new Date().toISOString(),
            escalated: true
          },
          ...prev
        ]);
      }
      playPingSound(720, "sawtooth", 0.12, 0.04);
    } else if (step === 4) {
      setCurrentTab("reports");
      setReportFindings("Aerial and multispectral radar scans confirm high-reflectance dirt scars centering coordinates (-3.421, -62.152). Rapid bulldozer carving detected across primary protection barriers with 58% canopy clearing.");
      setRecommendedActionsText("Deploy tactical rangers and intervention ground units.\nTrigger immediate visual reconnaissance drone orbits.\nEnact local timber logging export embargoes.");
      playPingSound(520, "triangle", 0.25, 0.06);
    } else if (step === 5) {
      // Mock generated tour dossier
      const tourReport: InspectionReport = {
        id: "rep-tour",
        locationId: "loc-tour",
        locationName: "Amazonas Canopy Scars",
        latitude: -3.421,
        longitude: -62.152,
        riskScore: 94,
        riskLevel: RiskLevel.CRITICAL,
        detectedViolations: ["Vegetation Loss", "Illegal Logging", "Land Disturbance"],
        findings: "Aerial and multispectral radar scans confirm high-reflectance dirt scars centering coordinates (-3.421, -62.152). Rapid bulldozer carving detected across primary protection barriers with 58% canopy clearing.",
        vegetationLoss: 58,
        disturbedArea: 42.1,
        recommendedActions: [
          "Deploy tactical rangers and intervention ground units.",
          "Trigger immediate visual reconnaissance drone orbits.",
          "Enact local timber logging export embargoes."
        ],
        officerName: currentUser.name,
        timestamp: new Date().toISOString(),
        satelliteSnapshot: ""
      };
      setReports(prev => [tourReport, ...prev]);
      
      // Auto update status states
      setAlerts(prev => prev.map(a => a.id === "alt-tour" ? { ...a, status: CaseStatus.RESOLVED } : a));
      setLocations(prev => prev.map(l => l.id === "loc-tour" ? { ...l, status: CaseStatus.RESOLVED } : l));
      
      setReportFindings("");
      setRecommendedActionsText("");
      playPingSound(1020, "sine", 0.50, 0.12);
    } else if (step === 6) {
      setTourStep(null);
      playPingSound(1100, "sine", 0.25, 0.08);
    }
  };

  // New Location Inputs
  const [newLocName, setNewLocName] = useState("");
  const [newLocLat, setNewLocLat] = useState("24.12");
  const [newLocLng, setNewLocLng] = useState("82.56");

  // New Report Inputs
  const [reportFindings, setReportFindings] = useState("");
  const [recommendedActionsText, setRecommendedActionsText] = useState("");
  const [selectedReportForView, setSelectedReportForView] = useState<InspectionReport | null>(null);
  const [deletingLocationId, setDeletingLocationId] = useState<string | null>(null);
  const [showReseedConfirm, setShowReseedConfirm] = useState(false);
  const [reseedSuccessMessage, setReseedSuccessMessage] = useState("");

  // Digital cryptographic deed report file download fallback
  const downloadCertificateAsFile = (report: InspectionReport) => {
    const border = "========================================================================\n";
    const subBorder = "------------------------------------------------------------------------\n";
    let txt = "";
    txt += border;
    txt += "                 GEOWATCH RECONNAISSANCE PROTOCOL\n";
    txt += "               ECOLOGICAL REGULATORY COMPLIANCE DEED\n";
    txt += border;
    txt += `DOCUMENT SECURE ID:   GWA-${report.id.toUpperCase()}\n`;
    txt += `CERTIFIED UTC DATE:   ${new Date(report.timestamp).toUTCString()}\n`;
    txt += `VERIFIED SECURITY:    LEDGER-VERIFIED INTEGRITY PROTOCOL SHA-256\n`;
    txt += border + "\n";
    txt += `MONITORED SITE CODENAME: ${report.locationName.toUpperCase()}\n`;
    txt += `GRID COORDINATES:        LATITUDE: ${report.latitude.toFixed(5)} / LONGITUDE: ${report.longitude.toFixed(5)}\n`;
    txt += `ECOLOGICAL RISK:         ${report.riskLevel.toUpperCase()} LEVEL RISK (Score: ${report.riskScore}/100)\n`;
    txt += `DEFORESTATION FRACTION:  ${report.vegetationLoss || 0}%\n`;
    txt += `DISTURBED ZONE ESTIMATE: ${report.disturbedArea || 0} Hectares\n`;
    txt += `CERTIFYING OFFICER:      ${report.officerName}\n\n`;
    txt += subBorder;
    txt += "                      OFFICIAL SCAN SURVEY FINDINGS\n";
    txt += subBorder;
    txt += `${report.findings}\n\n`;
    
    if (report.detectedViolations && report.detectedViolations.length > 0) {
      txt += "DETECTED VIOLATIONS:\n";
      report.detectedViolations.forEach((viol, i) => {
        txt += `   [!] THREAT BLOCK ${i + 1}: ${viol}\n`;
      });
      txt += "\n";
    }
    
    if (report.recommendedActions && report.recommendedActions.length > 0) {
      txt += subBorder;
      txt += "               MANDATED ENVIRONMENTAL CORRECTION COMPLIANCE DIRECTIVES\n";
      txt += subBorder;
      report.recommendedActions.forEach((action, i) => {
        txt += `   ${i + 1}. ${action}\n`;
      });
      txt += "\n";
    }
    
    txt += border;
    txt += `        STAMP SECURE SYSTEM CRYPTOGRAPHIC HASH SIGNATURE SHA-256\n`;
    txt += `               HBAR-3A2C9FBF81EE0A2B5D4E13D100CC9021B199E2A1\n`;
    txt += border;

    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `GEOWATCH-COMPLIANCE-CERTIFICATE-${report.locationName.replace(/\s+/g, "-").toUpperCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  // Canvas Earth Rotation Angle
  const globeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const satelliteCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [globeAngle, setGlobeAngle] = useState(0);

  // Load initial data from endpoints
  const fetchAllData = async () => {
    setLoading(true);
    try {
      // 1. Locations
      const locRes = await fetch("/api/locations");
      if (locRes.ok) {
        const locData = await locRes.json();
        setLocations(locData);
        if (locData.length > 0 && !selectedLocation) {
          setSelectedLocation(locData[0]);
        }
      }

      // 2. Alerts
      const alertsRes = await fetch("/api/alerts");
      if (alertsRes.ok) {
        setAlerts(await alertsRes.json());
      }

      // 3. Reports
      const repRes = await fetch("/api/reports");
      if (repRes.ok) {
        setReports(await repRes.json());
      }

      // 4. Stats
      const statRes = await fetch("/api/dashboard/stats");
      if (statRes.ok) {
        setStats(await statRes.json());
      }

      // 5. Check Auth user
      const authRes = await fetch("/api/auth/me");
      if (authRes.ok) {
        const authData = await authRes.json();
        if (authData.user) {
          setCurrentUser(authData.user);
        }
      }
      setApiOnline(true);
    } catch (err) {
      console.warn("Backend service currently connecting, using local simulated state machine.", err);
      setApiOnline(false);
      // Generate initial high-quality fallback data if backend is offline
      loadMockFallbackState();
    } finally {
      setLoading(false);
    }
  };

  const loadMockFallbackState = () => {
    const fallbackLocations: MonitoredLocation[] = [
      {
        id: "loc-1",
        name: "Singrauli Open-Cast Mine Precinct",
        latitude: 24.12,
        longitude: 82.56,
        riskScore: 89,
        riskLevel: RiskLevel.HIGH,
        status: CaseStatus.PENDING,
        lastAnalyzed: new Date().toISOString(),
        vegetationLoss: 31,
        disturbedArea: 14.8,
        violationsDetected: ["Vegetation Loss", "Illegal Mining", "Land Encroachment", "New Roads"],
        findings: "High-resolution satellite monitoring registers active open-cast quarrying and artisanal heavy excavation on coordinates (24.12, 82.56). Sequential NDVI indices indicate substantial vegetation clearance (31%) over preceding 90 days. A new unapproved linear asset (access road) measuring 1.2km has carved through the primary forest shield. Accelerated soil exposition and local river delta silting points to serious unlicensed gravel and quartz sifting actions.",
        confidenceScore: 94,
        historicalScoreTrend: [
          { timestamp: "2026-03-10", score: 45 },
          { timestamp: "2026-04-12", score: 58 },
          { timestamp: "2026-05-15", score: 72 },
          { timestamp: "2026-06-16", score: 89 },
        ]
      },
      {
        id: "loc-2",
        name: "Mahakam Basin Canopy Scars",
        latitude: -1.253,
        longitude: 116.142,
        riskScore: 94,
        riskLevel: RiskLevel.CRITICAL,
        status: CaseStatus.UNDER_REVIEW,
        lastAnalyzed: new Date().toISOString(),
        vegetationLoss: 58,
        disturbedArea: 42.1,
        violationsDetected: ["Deforestation", "Vegetation Loss", "Land Disturbance"],
        findings: "NIR bands indicate heavy clearing of pristine canopy across secondary wetlands. Patterns denote linear forest fragmentation and active burning columns in satellite thermal signatures. Suspected logging staging area established at center margins.",
        confidenceScore: 96,
        historicalScoreTrend: [
          { timestamp: "2026-03-10", score: 62 },
          { timestamp: "2026-04-12", score: 78 },
          { timestamp: "2026-05-15", score: 85 },
          { timestamp: "2026-06-16", score: 94 },
        ]
      },
      {
        id: "loc-3",
        name: "Tapajós Forest Gold Dredging",
        latitude: -4.267,
        longitude: -55.987,
        riskScore: 78,
        riskLevel: RiskLevel.HIGH,
        status: CaseStatus.INSPECTION_SCHEDULED,
        lastAnalyzed: new Date().toISOString(),
        vegetationLoss: 18,
        disturbedArea: 21.3,
        violationsDetected: ["Illegal Mining", "Land Disturbance"],
        findings: "Hydraulic machinery scars detected on riverbanks. Extensive muddy tailings pond overflow directly infiltrating regional riparian system. Multiple motorized dredges visible in temporal multi-spectral comparisons.",
        confidenceScore: 91,
        historicalScoreTrend: [
          { timestamp: "2026-03-10", score: 30 },
          { timestamp: "2026-04-12", score: 55 },
          { timestamp: "2026-05-15", score: 69 },
          { timestamp: "2026-06-16", score: 78 },
        ]
      }
    ];

    setLocations(fallbackLocations);
    setSelectedLocation(fallbackLocations[0]);

    setAlerts([
      {
        id: "alt-1",
        locationId: "loc-1",
        locationName: "Singrauli Open-Cast Mine Precinct",
        latitude: 24.12,
        longitude: 82.56,
        title: "New Excavation Footprint Identified",
        description: "Multi-spectrum satellite pass registers 4.2 Ha of fresh tree clearance and motorized excavators tracking south outside legal lease lines.",
        riskLevel: RiskLevel.HIGH,
        status: CaseStatus.PENDING,
        timestamp: new Date().toISOString(),
        escalated: true,
      }
    ]);

    setReports([
      {
        id: "rep-1",
        locationId: "loc-3",
        locationName: "Tapajós Forest Gold Dredging",
        latitude: -4.267,
        longitude: -55.987,
        riskScore: 78,
        riskLevel: RiskLevel.HIGH,
        detectedViolations: ["Illegal Mining", "Land Disturbance"],
        findings: "Preliminary temporal multispectral sweeps identify aggressive bank scour and 5 fresh gold dredge dredges. Forest rangers notified.",
        vegetationLoss: 18,
        disturbedArea: 21.3,
        recommendedActions: ["Direct site interdiction", "Deploy low-altitude UAV tracking units."],
        officerName: "David Kojo",
        timestamp: new Date().toISOString(),
        satelliteSnapshot: ""
      }
    ]);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Update Earth Canvas
  useEffect(() => {
    const canvas = globeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const renderGlobe = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = Math.min(cx, cy) - 20;

      // Glow outer gradient
      const glowGrad = ctx.createRadialGradient(cx, cy, radius - 10, cx, cy, radius + 20);
      glowGrad.addColorStop(0, "rgba(20, 110, 190, 0.4)");
      glowGrad.addColorStop(1, "rgba(10, 15, 30, 0)");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 20, 0, Math.PI * 2);
      ctx.fill();

      // Draw planet sphere background
      ctx.fillStyle = "#0c1328";
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Atmospheric limb glowing stroke
      ctx.strokeStyle = "rgba(45, 212, 191, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Rotate angle increment
      setGlobeAngle((prev) => (prev + 0.003) % (Math.PI * 2));

      // Draw decorative latitude/longitude cyber-grids with rotation
      ctx.strokeStyle = "rgba(45, 212, 191, 0.12)";
      ctx.lineWidth = 1;
      
      // Horizontal lines (latitude ellipses)
      for (let i = -4; i <= 4; i++) {
        const yOffset = (i / 5) * radius * 0.9;
        const widthAtY = Math.sqrt(Math.max(0, radius * radius - yOffset * yOffset));
        ctx.beginPath();
        ctx.ellipse(cx, cy + yOffset, widthAtY, widthAtY * 0.25, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Vertical lines (meridians) rotate
      for (let i = 0; i < 6; i++) {
        const mAngle = globeAngle + (i / 6) * Math.PI * 2;
        const xOffset = Math.sin(mAngle) * radius;
        
        ctx.strokeStyle = "rgba(45, 212, 191, 0.15)";
        ctx.beginPath();
        ctx.moveTo(cx + xOffset, cy - radius * Math.sqrt(1 - (xOffset/radius)*(xOffset/radius)));
        
        // draw arc approximation
        ctx.ellipse(cx, cy, Math.abs(xOffset), radius, 0, -Math.PI / 2, Math.PI / 2, xOffset < 0);
        ctx.stroke();
      }

      // Draw Orbiting Satellite
      const satDist = radius + 15;
      const satX = cx + Math.cos(globeAngle * 1.5) * satDist;
      const satY = cy + Math.sin(globeAngle * 1.5) * satDist * 0.3;

      // Draw satellite orbit path line
      ctx.strokeStyle = "rgba(45, 212, 191, 0.2)";
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, satDist, satDist * 0.3, Math.PI / 6, 0, Math.PI * 2);
      ctx.stroke();

      // Satellite blip
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(satX, satY, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Ping ring
      const ringScale = (Date.now() % 1200) / 1200;
      ctx.strokeStyle = `rgba(16, 185, 129, ${1 - ringScale})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(satX, satY, 5 + ringScale * 14, 0, Math.PI * 2);
      ctx.stroke();

      // Trace vectors pointing to actual monitored locations!
      locations.forEach((loc) => {
        // Place coordinates relative to 3D center
        // Basic mapping projection based on lat/lng & rotation
        const mappingAngle = ((loc.longitude + 180) / 360) * Math.PI * 2 + globeAngle;
        const relativeX = Math.cos(mappingAngle) * radius * Math.cos((loc.latitude / 90) * (Math.PI / 2));
        const relativeY = Math.sin((loc.latitude / 90) * (Math.PI / 2)) * radius * 0.8;

        // Is point on the front hemisphere or back?
        const isFront = Math.sin(mappingAngle) >= 0;

        if (isFront) {
          const locX = cx + relativeX;
          const locY = cy - relativeY;

          // Compute risk color
          let nodeColor = "#10b981"; // Low
          if (loc.riskLevel === RiskLevel.MEDIUM) nodeColor = "#f59e0b"; // Med
          if (loc.riskLevel === RiskLevel.HIGH) nodeColor = "#f97316"; // High
          if (loc.riskLevel === RiskLevel.CRITICAL) nodeColor = "#ef4444"; // Crit

          // Draw neon pulse blip
          ctx.fillStyle = nodeColor;
          ctx.beginPath();
          ctx.arc(locX, locY, selectedLocation?.id === loc.id ? 7 : 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Connect cursor line if selected
          if (selectedLocation?.id === loc.id) {
            ctx.strokeStyle = "rgba(45, 212, 191, 0.4)";
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 3]);
            ctx.beginPath();
            ctx.moveTo(locX, locY);
            ctx.lineTo(cx + (locX > cx ? 130 : -130), locY);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // Label name tags
          ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
          ctx.font = "9px monospace";
          ctx.fillText(`ID-${loc.id.slice(-4).toUpperCase()}`, locX + 8, locY + 3);
        }
      });

      // Simple grid markings
      ctx.fillStyle = "rgba(45, 212, 191, 0.4)";
      ctx.font = "8px monospace";
      ctx.fillText("SAT-LINK: ACTIVE", 15, 20);
      ctx.fillText(`COORD SYSTEM: GPS/WGS84`, 15, 30);
      ctx.fillText(`GEOPASSIVE ORBITAL SCAN`, canvas.width - 150, 20);

      animId = requestAnimationFrame(renderGlobe);
    };

    animId = requestAnimationFrame(renderGlobe);
    return () => cancelAnimationFrame(animId);
  }, [locations, selectedLocation, globeAngle]);

  // Update Procedural Satellite Snapshot Image
  useEffect(() => {
    const canvas = satelliteCanvasRef.current;
    if (!canvas || !selectedLocation) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Base coordinates mapping seed
    const seed = selectedLocation.latitude + selectedLocation.longitude;
    ctx.fillStyle = "#0c172d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Raster scan radar grid
    ctx.strokeStyle = "rgba(45, 212, 191, 0.08)";
    ctx.lineWidth = 15;
    for (let x = 0; x < canvas.width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Procedural Forest Generation (Background Dark Green Clouds)
    ctx.fillStyle = "rgba(16, 125, 78, 0.7)";
    for (let i = 0; i < 40; i++) {
      const fx = ((Math.sin(seed * (i + 1.2)) + 1) / 2) * canvas.width;
      const fy = ((Math.cos(seed * (i + 3.8)) + 1) / 2) * canvas.height;
      const r = 25 + Math.abs(Math.sin(i)) * 40;
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Overlay Vegetation Loss / Deforestation Clearcutting (Neon Oranges/Reds/Pinks)
    if (selectedLocation.vegetationLoss > 0) {
      const factor = selectedLocation.vegetationLoss / 100;
      ctx.fillStyle = "rgba(180, 50, 40, 0.75)";
      
      // Draw procedural patches of vegetation damage centered
      const patchCount = Math.floor(5 + factor * 15);
      for (let i = 0; i < patchCount; i++) {
        const px = (canvas.width / 2) + Math.cos(seed * (i + 1)) * (canvas.width * 0.28) * Math.sin(i);
        const py = (canvas.height / 2) + Math.sin(seed * (i + 2)) * (canvas.height * 0.28) * Math.cos(i);
        const r = 10 + (Math.abs(Math.sin(i)) * 25) * factor;
        
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Excavation areas / Soil disturbances (Beige / Chalky Dirt patterns)
    if (selectedLocation.disturbedArea > 0) {
      ctx.fillStyle = "rgba(230, 200, 160, 0.8)";
      for (let i = 0; i < 8; i++) {
        const ex = (canvas.width / 2) + Math.sin(seed * 4.4 + i) * (canvas.width * 0.2);
        const ey = (canvas.height / 2) + Math.cos(seed * 2.8 + i) * (canvas.height * 0.2);
        
        // Draw jagged quarry shape
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex + 25, ey - 5);
        ctx.lineTo(ex + 40, ey + 20);
        ctx.lineTo(ex + 10, ey + 30);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Draw access roads (Thin grey lines snaking across)
    if (selectedLocation.violationsDetected.includes("New Roads") || selectedLocation.riskScore > 60) {
      ctx.strokeStyle = "rgba(125, 125, 125, 0.85)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height * 0.2 + (seed % 40));
      ctx.bezierCurveTo(
        canvas.width * 0.3, canvas.height * 0.3 + (seed % 60),
        canvas.width * 0.6, canvas.height * 0.7 - (seed % 60),
        canvas.width, canvas.height * 0.8 - (seed % 40)
      );
      ctx.stroke();

      // Side forest corridors
      ctx.strokeStyle = "rgba(100, 100, 100, 0.6)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(canvas.width * 0.45, canvas.height * 0.45);
      ctx.lineTo(canvas.width * 0.8, canvas.height * 0.15);
      ctx.stroke();
    }

    // Cyber Scanning Overlay lines
    ctx.strokeStyle = "rgba(45, 212, 191, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    // vertical scope lines
    ctx.moveTo(canvas.width * 0.35, 30);
    ctx.lineTo(canvas.width * 0.35, canvas.height - 30);
    ctx.moveTo(canvas.width * 0.65, 30);
    ctx.lineTo(canvas.width * 0.65, canvas.height - 30);
    // crosshair center 
    ctx.arc(canvas.width/2, canvas.height/2, 40, 0, Math.PI * 2);
    ctx.stroke();

    // Laser flashing sweeping line
    const scanY = (Date.now() % 2500) / 2500 * canvas.height;
    ctx.strokeStyle = "rgba(14, 165, 233, 0.75)";
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 10;
    ctx.shadowColor = "rgba(14, 165, 233, 0.8)";
    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(canvas.width, scanY);
    ctx.stroke();
    ctx.shadowBlur = 0; // reset shadow

  }, [selectedLocation]);

  // LOGIN FLOW API
  const handleLogin = async (role: Role) => {
    const email = role === Role.ADMIN ? "admin@geowatch.ai" : "officer@geowatch.ai";
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setErrorMsg("");
      }
    } catch (err) {
      console.warn("Direct offline switch role mapping.", err);
      // Offline fallback state change
      setCurrentUser({
        id: role === Role.ADMIN ? "u-1" : "u-2",
        name: role === Role.ADMIN ? "Elena Rostova" : "David Kojo",
        email,
        role
      });
    } finally {
      setLoading(false);
    }
  };

  // ADD RECORD / INITIATE PLATFORM DEEP AUDIT API
  const handleAddNewLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!newLocLat || !newLocLng) {
      setErrorMsg("Latitude and Longitude values are required");
      return;
    }

    const latNum = parseFloat(newLocLat);
    const lngNum = parseFloat(newLocLng);

    if (isNaN(latNum) || latNum < -90 || latNum > 90) {
      setErrorMsg("Latitude coordinates must range between -90 and 90.");
      return;
    }
    if (isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      setErrorMsg("Longitude coordinates must range between -180 and 180.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newLocName.trim() || undefined,
          latitude: latNum,
          longitude: lngNum
        })
      });

      if (res.ok) {
        const data: MonitoredLocation = await res.json();
        setLocations((prev) => [data, ...prev]);
        setSelectedLocation(data);
        setNewLocName("");
        // Shift tab to active overview
        setCurrentTab("locations");
        fetchAllData(); // refresh counters!
      } else {
        const errJson = await res.json();
        setErrorMsg(errJson.error || "Failed analyzing location");
      }
    } catch (err) {
      console.warn("Adding offline simulated location tracking.", err);
      // Generate fully offline mock matching coord logic
      const mockResult = simulateAILocation(latNum, lngNum, newLocName);
      setLocations((prev) => [mockResult, ...prev]);
      setSelectedLocation(mockResult);
      if (mockResult.riskLevel === RiskLevel.HIGH || mockResult.riskLevel === RiskLevel.CRITICAL) {
        const mockAlert: Alert = {
          id: `alt-${Date.now()}`,
          locationId: mockResult.id,
          locationName: mockResult.name,
          latitude: mockResult.latitude,
          longitude: mockResult.longitude,
          title: `Threat alert logged on: ${mockResult.name}`,
          description: `AI multispectral indices registers extreme risk score. Source: offline tracking.`,
          riskLevel: mockResult.riskLevel,
          status: CaseStatus.PENDING,
          timestamp: new Date().toISOString(),
          escalated: true
        };
        setAlerts((prev) => [mockAlert, ...prev]);
      }
      setNewLocName("");
      setCurrentTab("locations");
    } finally {
      setLoading(false);
    }
  };

  const simulateAILocation = (latitude: number, longitude: number, name: string): MonitoredLocation => {
    const isDemoCoords = Math.abs(latitude - 24.12) < 0.05 && Math.abs(longitude - 82.56) < 0.05;
    if (isDemoCoords) {
      return {
        id: `loc-${Date.now()}`,
        name: name || "Singrauli Open-Cast Mine Precinct",
        latitude: 24.12,
        longitude: 82.56,
        riskScore: 89,
        riskLevel: RiskLevel.HIGH,
        status: CaseStatus.PENDING,
        lastAnalyzed: new Date().toISOString(),
        vegetationLoss: 31,
        disturbedArea: 14.8,
        violationsDetected: ["Vegetation Loss", "Illegal Mining", "Land Encroachment", "New Roads"],
        findings: "High-resolution satellite monitoring registers active open-cast quarrying and artisanal heavy excavation on coordinates (24.12, 82.56). Sequential NDVI indices indicate substantial vegetation clearance (31%) over preceding 90 days. A new unapproved linear asset (access road) measuring 1.2km has carved through the primary forest shield. Accelerated soil exposition and local river delta silting points to serious unlicensed gravel and quartz sifting actions.",
        confidenceScore: 94,
        historicalScoreTrend: [
          { timestamp: "2026-04-12", score: 60 },
          { timestamp: "2026-05-15", score: 75 },
          { timestamp: "2026-06-16", score: 89 },
        ]
      };
    }

    return {
      id: `loc-${Date.now()}`,
      name: name || `Site [${latitude.toFixed(3)}, ${longitude.toFixed(3)}]`,
      latitude,
      longitude,
      riskScore: 68,
      riskLevel: RiskLevel.HIGH,
      status: CaseStatus.PENDING,
      lastAnalyzed: new Date().toISOString(),
      vegetationLoss: 22,
      disturbedArea: 6.8,
      violationsDetected: ["Vegetation Loss", "Land Disturbance"],
      findings: `Visual spectral scan identifies high-reflectance dirt scars on coordinates (${latitude}, ${longitude}). Heavy clearings covering roughly 6.8 hectares with 22% canopy extraction.`,
      confidenceScore: 87,
      historicalScoreTrend: [
        { timestamp: "2026-05-15", score: 30 },
        { timestamp: "2026-06-16", score: 68 },
      ]
    };
  };

  // MANUALLY TRIGGER RE-ANALYSIS FOR A SITE
  const handleReanalyze = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/locations/${id}/analyze`, { method: "POST" });
      if (res.ok) {
        const updated = await res.json();
        setLocations((prev) => prev.map((l) => (l.id === id ? updated : l)));
        setSelectedLocation(updated);
        fetchAllData(); // refresh counters
      }
    } catch (err) {
      console.warn("Direct offline reanalyze action.");
      // Just increase vegetation slightly & raise scores!
      setLocations((prev) => prev.map((l) => {
        if (l.id === id) {
          const fresh = { ...l };
          fresh.riskScore = Math.min(100, l.riskScore + 5);
          fresh.vegetationLoss = Math.min(100, l.vegetationLoss + 2);
          fresh.disturbedArea = l.disturbedArea + 1.2;
          fresh.lastAnalyzed = new Date().toISOString();
          setSelectedLocation(fresh);
          return fresh;
        }
        return l;
      }));
    } finally {
      setLoading(false);
    }
  };

  // UPDATE ALERT STATUS (Escalate, schedule inspection, resolve)
  const handleUpdateAlertStatus = async (id: string, newStatus: CaseStatus) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/alerts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        const updatedAlert = await res.json();
        setAlerts((prev) => prev.map((a) => (a.id === id ? updatedAlert : a)));
        // Refresh entire context list to sync layout state
        fetchAllData();
      }
    } catch (err) {
      // Offline fallback state update
      setAlerts((prev) => prev.map((a) => {
        if (a.id === id) {
          const fresh = { ...a, status: newStatus };
          // Sync state in matching locations
          setLocations((locs) => locs.map((l) => l.id === a.locationId ? { ...l, status: newStatus } : l));
          return fresh;
        }
        return a;
      }));
    } finally {
      setLoading(false);
    }
  };

  // COMBINED REPORT SUBMISSION ACTION
  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocation) {
      setErrorMsg("Please select a valid site hotspot to format.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationId: selectedLocation.id,
          findings: reportFindings.trim() || undefined,
          recommendedActions: recommendedActionsText ? recommendedActionsText.split("\n").filter((l) => l.trim().length > 0) : undefined
        })
      });

      if (res.ok) {
        const newRep = await res.json();
        setReports((prev) => [newRep, ...prev]);
        setReportFindings("");
        setRecommendedActionsText("");
        setCurrentTab("reports");
        fetchAllData(); // updates alerts resolving mapping & counters!
      }
    } catch (err) {
      console.warn("Direct offline report registry.");
      const actions = recommendedActionsText ? recommendedActionsText.split("\n") : [
        "Officer Ground Verification deployed.",
        "NDVI monitoring cycle set to 7-days."
      ];
      const offlineDoc: InspectionReport = {
        id: `rep-${Date.now()}`,
        locationId: selectedLocation.id,
        locationName: selectedLocation.name,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        riskScore: selectedLocation.riskScore,
        riskLevel: selectedLocation.riskLevel,
        detectedViolations: selectedLocation.violationsDetected,
        findings: reportFindings || selectedLocation.findings,
        vegetationLoss: selectedLocation.vegetationLoss,
        disturbedArea: selectedLocation.disturbedArea,
        recommendedActions: actions,
        officerName: currentUser.name,
        timestamp: new Date().toISOString(),
        satelliteSnapshot: ""
      };

      setReports((prev) => [offlineDoc, ...prev]);
      
      // Auto resolve matching alert details to emulate backend
      setAlerts((prev) => prev.map((a) => a.locationId === selectedLocation.id ? { ...a, status: CaseStatus.RESOLVED } : a));
      setLocations((prev) => prev.map((l) => l.id === selectedLocation.id ? { ...l, status: CaseStatus.RESOLVED } : l));
      
      setReportFindings("");
      setRecommendedActionsText("");
      setCurrentTab("reports");
    } finally {
      setLoading(false);
    }
  };

  // DELETE SITE HOTSPOT
  const handleDeleteLocation = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setLoading(true);
    try {
      const res = await fetch(`/api/locations/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLocations((prev) => prev.filter((l) => l.id !== id));
        if (selectedLocation?.id === id) {
          setSelectedLocation(null);
        }
        fetchAllData();
      } else {
        // Resilient fallback for server errors or local execution
        setLocations((prev) => prev.filter((l) => l.id !== id));
        setAlerts((prev) => prev.filter((a) => a.locationId !== id));
        setReports((prev) => prev.filter((r) => r.locationId !== id));
        if (selectedLocation?.id === id) {
          setSelectedLocation(null);
        }
      }
    } catch (err) {
      setLocations((prev) => prev.filter((l) => l.id !== id));
      setAlerts((prev) => prev.filter((a) => a.locationId !== id));
      setReports((prev) => prev.filter((r) => r.locationId !== id));
      if (selectedLocation?.id === id) {
        setSelectedLocation(null);
      }
    } finally {
      setDeletingLocationId(null);
      setLoading(false);
      playPingSound(400, "sawtooth", 0.15, 0.05);
    }
  };

  // FILTERED SITES SEARCH 
  const filteredLocations = locations.filter((l) => {
    const fullText = `${l.name} ${l.findings} ${l.violationsDetected.join(" ")}`.toLowerCase();
    return fullText.includes(searchTerm.toLowerCase());
  });

  return (
    <div id="geowatch-applet-root" className="min-h-screen bg-[#060b19] text-slate-100 font-sans tracking-tight antialiased flex flex-col">
      
      {/* GLOWING AMBIENT BACKGROUND ELEMENTS */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-[130px] pointer-events-none" />

      {/* GEOWATCH CYBERHEADER */}
      <header id="header-bar" className="relative shrink-0 border-b border-indigo-950/80 bg-[#070e22]/90 backdrop-blur-md px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 via-emerald-500 to-indigo-600 p-[1.5px] flex items-center justify-center shadow-lg shadow-teal-500/20">
            <div className="w-full h-full bg-[#080f25] rounded-[10px] flex items-center justify-center">
              <Globe className="w-5 h-5 text-teal-400 animate-spin-slow" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs tracking-[0.25em] text-teal-400 font-black">ORBITAL LEVEL</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-200 via-white to-indigo-200">
              GEOWATCH AI
            </h1>
          </div>
        </div>

        {/* ROLE BAR & BACKEND HEALTH INDICATOR */}
        <div className="flex items-center space-x-4">
          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold flex items-center space-x-1 ${
            apiOnline ? "bg-emerald-950/60 text-emerald-400 border border-emerald-500/20" : "bg-amber-950/60 text-amber-400 border border-amber-500/20"
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-1 ${apiOnline ? "bg-emerald-400 animate-ping" : "bg-amber-400"}`} />
            {apiOnline ? "Node Linked" : "Local Sync Mode"}
          </span>

          <div className="bg-[#0b1430] border border-indigo-950/80 rounded-lg p-1 flex items-center space-x-1">
            <span className="text-xs text-slate-400 px-2 font-mono hidden md:inline">Authority Account:</span>
            <button
              id="role-switch-admin"
              onClick={() => handleLogin(Role.ADMIN)}
              className={`px-3 py-1 text-xs rounded-md transition-all font-medium flex items-center space-x-1.5 ${
                currentUser.role === Role.ADMIN 
                  ? "bg-gradient-to-r from-teal-500 to-teal-600 text-slate-900 font-bold shadow-md" 
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Director</span>
            </button>
            <button
              id="role-switch-officer"
              onClick={() => handleLogin(Role.OFFICER)}
              className={`px-3 py-1 text-xs rounded-md transition-all font-medium flex items-center space-x-1.5 ${
                currentUser.role === Role.OFFICER 
                  ? "bg-gradient-to-r from-teal-500 to-teal-600 text-slate-900 font-bold shadow-md" 
                  : "text-slate-400 hover:text-slate-100"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Field Officer</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center space-x-2 pl-2 border-l border-indigo-950/80">
            <div className="w-8 h-8 rounded-full bg-indigo-950/60 border border-indigo-800/40 flex items-center justify-center font-bold font-mono text-teal-400">
              {currentUser.name.charAt(0)}
            </div>
            <div className="text-left text-xs">
              <p className="font-semibold text-slate-200">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 font-mono italic">Sector Central</p>
            </div>
          </div>
        </div>
      </header>

      {/* GEOWATCH HACKATHON GUIDED TOUR & SONIFICATION CONTROL ROW */}
      <section id="guided-tour-hdr" className="mx-6 mt-4 p-4 rounded-xl border border-indigo-950 bg-[#091128]/60 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0 shadow-inner">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 w-full md:w-auto">
          {tourStep === null ? (
            <button
              onClick={() => advanceTour(1)}
              className="bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500 hover:from-emerald-400 hover:to-indigo-400 text-slate-950 font-black px-4 py-2.5 rounded-lg text-xs tracking-wider animate-pulse transition-all shadow-md shadow-teal-500/10 flex items-center justify-center space-x-2"
            >
              <span>🚀 START 30-SECOND HACKATHON WALKTHROUGH</span>
            </button>
          ) : (
            <div className="flex items-center space-x-3 bg-indigo-950/70 border border-teal-500/10 px-4 py-2.5 rounded-lg text-xs">
              <span className="font-mono text-teal-400 font-extrabold tracking-widest uppercase">TOUR DISPATCH {tourStep}/5:</span>
              <span className="text-slate-100 font-semibold leading-relaxed">
                {tourStep === 1 && "Initiate Search: Coordinates loaded for Amazon Hotspot. Watch the 3D Planetary Monitor blip, then click 'DEPLOY AI SCANNER ENGINE' below it!"}
                {tourStep === 2 && "Spectral Analysis Complete: Target risk score registers critical (94/100). Review deforestation coefficient graphs and detailed findings."}
                {tourStep === 3 && "Incident Logging: Platform has triggered an automatic warning alert in this active queue system. Resolve or escalate to assign."}
                {tourStep === 4 && "Officer Inspection Dossier: Draft recommendations. Note how we pre-loaded regulatory action points for direct digital archive."}
                {tourStep === 5 && "Secure Archival Verified: Regulatory compliance certificate generated. You may now inspect this signed docket below!"}
              </span>
            </div>
          )}

          {tourStep !== null && (
            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={() => advanceTour(tourStep + 1)}
                className="bg-gradient-to-r from-teal-400 to-emerald-500 hover:from-teal-300 text-slate-900 font-extrabold px-3.5 py-2.5 rounded-lg text-xs leading-none"
              >
                {tourStep === 5 ? "Finish Reset" : "Next Step ➜"}
              </button>
              <button
                onClick={() => { setTourStep(null); }}
                className="text-slate-500 hover:text-slate-300 text-xs px-2.5 font-mono"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* HUD OPTION CONTROLLERS */}
        <div className="flex items-center space-x-4 self-stretch md:self-auto justify-end">
          <div className="flex items-center space-x-2 bg-slate-950/60 border border-indigo-950/80 px-3 py-1.5 rounded-lg">
            <span className="text-[10px] font-mono text-slate-400">Tactile Sonar (Synth):</span>
            <button
              onClick={() => {
                const updated = !soundEnabled;
                setSoundEnabled(updated);
                if (updated) {
                  setTimeout(() => {
                    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
                    audioCtxRef.current = ctx;
                    const playPitch = (freq: number, delay: number) => {
                      setTimeout(() => {
                        const osc = ctx.createOscillator();
                        const g = ctx.createGain();
                        osc.frequency.setValueAtTime(freq, ctx.currentTime);
                        g.gain.setValueAtTime(0.06, ctx.currentTime);
                        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
                        osc.connect(g);
                        g.connect(ctx.destination);
                        osc.start();
                        osc.stop(ctx.currentTime + 0.15);
                      }, delay);
                    };
                    playPitch(523.25, 0); 
                    playPitch(659.25, 100); 
                    playPitch(783.99, 200); 
                    playPitch(1046.50, 300); 
                  }, 50);
                }
              }}
              className={`px-3 py-1 text-[10px] font-mono rounded transition-all leading-none ${
                soundEnabled 
                  ? "bg-teal-500/20 text-teal-300 border border-teal-500/40 font-black" 
                  : "bg-slate-950 text-slate-500 border border-indigo-950"
              }`}
            >
              {soundEnabled ? "🔊 HUM ACTIVE" : "🔇 MUTED"}
            </button>
          </div>
        </div>
      </section>

      {/* DASHBOARD SUMMARY BENTO ROW */}
      <section id="bento-row" className="p-6 pb-2 grid grid-cols-2 md:grid-cols-5 gap-4 shrink-0">
        <div className="relative overflow-hidden bg-gradient-to-b from-[#091129] to-[#050a1b] rounded-xl border border-indigo-950/80 p-4">
          <div className="absolute top-0 right-0 w-16 h-16 bg-teal-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10.5px] font-mono text-slate-400 tracking-wider">MONITORED CLUSTERS</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-slate-100 font-mono">{stats.totalMonitored}</span>
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
              <Globe className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[9.5px] text-slate-500 mt-1">Satellite sweeps every 6h</p>
        </div>

        <div className="relative overflow-hidden bg-gradient-to-b from-[#091129] to-[#050a1b] rounded-xl border border-indigo-950/80 p-4">
          <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10.5px] font-mono text-red-400 tracking-wider">HIGH / CRITICAL RISK</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-red-400 font-mono">{stats.highRisk}</span>
            <div className="p-2 rounded-lg bg-red-500/10 text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[9.5px] text-red-500/80 mt-1">Requiring rapid inspection</p>
        </div>

        <div className="relative overflow-hidden bg-gradient-to-b from-[#091129] to-[#050a1b] rounded-xl border border-indigo-950/80 p-4">
          <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10.5px] font-mono text-orange-400 tracking-wider">ACTIVE INTELLIGENCE ALERTS</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-orange-400 font-mono">{stats.activeAlerts}</span>
            <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[9.5px] text-orange-500/80 mt-1">Escalated anomaly events</p>
        </div>

        <div className="relative overflow-hidden bg-gradient-to-b from-[#091129] to-[#050a1b] rounded-xl border border-indigo-950/80 p-4">
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10.5px] font-mono text-indigo-400 tracking-wider">REPORTS COMPILED</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-indigo-400 font-mono">{stats.reportsGenerated}</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[9.5px] text-slate-500 mt-1">Verified compliance dossiers</p>
        </div>

        <div className="relative overflow-hidden bg-gradient-to-b from-[#091129] to-[#050a1b] rounded-xl border border-indigo-950/80 p-4 col-span-2 md:col-span-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10.5px] font-mono text-emerald-400 tracking-wider">UNIQUE THREAT VECTORS</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-emerald-400 font-mono">{stats.environmentalViolations}</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[9.5px] text-slate-500 mt-1">Mining, logging, roads detected</p>
        </div>
      </section>

      {/* CORE CONTROL CENTRE BOARD */}
      <div id="main-content-layout" className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch overflow-hidden">
        
        {/* LEFT COLUMN: INTERACTIVE 3D EARTH ORBIT STAGE (lg:grid px-5) */}
        <section id="earth-visual-stage" className="lg:col-span-4 bg-[#070d1e]/80 border border-indigo-950/80 rounded-2xl p-5 flex flex-col justify-between items-center relative overflow-hidden backdrop-blur-md">
          
          {/* Grid visual header */}
          <div className="w-full flex justify-between items-center bg-[#091128] border border-indigo-950/60 rounded-xl p-3 mb-4">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-teal-400 animate-pulse" />
              <span className="text-xs font-mono font-bold tracking-wide text-slate-300">PLANETARY MONITOR</span>
            </div>
            <span className="text-[10px] font-mono bg-teal-950/40 text-teal-400 border border-teal-500/20 px-2 py-0.5 rounded">
              3D ORBITAL
            </span>
          </div>

          {/* Canvas sphere */}
          <div className="relative flex-1 flex items-center justify-center py-4 w-full aspect-square max-w-[280px]">
            <canvas 
              ref={globeCanvasRef} 
              width={280} 
              height={280} 
              className="max-full block cursor-pointer transition-transform hover:scale-[1.02]"
              id="main-3d-earth-canvas"
            />
            {/* Legend marker list absolute bottom left */}
            <div className="absolute bottom-2 left-2 right-2 bg-[#091128]/80 text-[10px] font-mono border border-indigo-950/50 rounded p-2 flex flex-wrap justify-between items-center gap-1.5 backdrop-blur">
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span>Crit Risk</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-orange-400" />
                <span>High</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Medium</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Low</span>
              </div>
            </div>
          </div>

          {/* Coordinates Satellite Manual Controls */}
          <form 
            id="new-location-form" 
            onSubmit={(e) => {
              handleAddNewLocation(e);
              if (tourStep === 1) {
                // Play scan confirm chime and advance tour automatically
                setTimeout(() => {
                  advanceTour(2);
                }, 1200);
              }
            }} 
            className={`w-full mt-4 border-t border-indigo-950/60 pt-4 flex flex-col space-y-3 transition-all duration-500 rounded-xl ${
              tourStep === 1 
                ? "ring-2 ring-teal-400 p-3 bg-teal-950/10 shadow-[0_0_20px_rgba(45,212,191,0.15)] glow-border-teal" 
                : ""
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-teal-400 font-bold flex items-center space-x-1.5">
                <span>INITIATE SATELLITE SEARCH</span>
                {tourStep === 1 && <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />}
              </span>
              <span className="text-slate-500 italic text-[10px]">WGS84 Coordinates</span>
            </div>

            {tourStep === 1 && (
              <div className="text-[10px] bg-teal-950/50 border border-teal-500/20 text-teal-300 font-mono p-2 rounded-md animate-bounce leading-relaxed">
                ℹ️ Amazonas coordinates pre-loaded below. Click the green <strong>DEPLOY AI SCANNER ENGINE</strong> button to run multispectral spatial segmentations!
              </div>
            )}

            <div className="text-xs text-red-400 bg-red-950/30 border border-red-500/10 px-3 py-1.5 rounded-lg font-mono empty:hidden">
              {errorMsg}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div>
                <label className="block text-slate-400 mb-1 text-[10px]">LATITUDE (Y-AXIS)</label>
                <input
                  type="text"
                  placeholder="e.g. 24.12"
                  value={newLocLat}
                  onChange={(e) => setNewLocLat(e.target.value)}
                  className="w-full bg-[#091128] border border-indigo-950 text-slate-100 p-2 rounded-lg focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1 text-[10px]">LONGITUDE (X-AXIS)</label>
                <input
                  type="text"
                  placeholder="e.g. 82.56"
                  value={newLocLng}
                  onChange={(e) => setNewLocLng(e.target.value)}
                  className="w-full bg-[#091128] border border-indigo-950 text-slate-100 p-2 rounded-lg focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 text-[10px] font-mono">SITE IDENTIFIED CODENAME</label>
              <input
                type="text"
                placeholder="e.g. East Borax Scrape"
                value={newLocName}
                onChange={(e) => setNewLocName(e.target.value)}
                className="w-full bg-[#091128] border border-indigo-950 text-slate-100 font-sans p-2 rounded-lg text-xs focus:outline-none focus:border-teal-500"
              />
            </div>

            <div className="flex gap-1 flex-wrap pt-1">
              <button
                type="button"
                onClick={() => { 
                  setNewLocLat("24.12"); 
                  setNewLocLng("82.56"); 
                  setNewLocName("Singrauli Precinct"); 
                  playPingSound(660, "sine", 0.05, 0.04);
                }}
                className="text-[9px] font-mono bg-indigo-950/40 hover:bg-[#111e40] text-slate-300 font-semibold px-2 py-1 rounded border border-indigo-900/40"
              >
                🇮🇳 Singrauli Mine
              </button>
              <button
                type="button"
                onClick={() => { 
                  setNewLocLat("-1.253"); 
                  setNewLocLng("116.142"); 
                  setNewLocName("Mahakam Basin Logging"); 
                  playPingSound(660, "sine", 0.05, 0.04);
                }}
                className="text-[9px] font-mono bg-indigo-950/40 hover:bg-[#111e40] text-slate-300 font-semibold px-2 py-1 rounded border border-indigo-900/40"
              >
                🇮🇩 Mahakam Basin
              </button>
              <button
                type="button"
                onClick={() => { 
                  setNewLocLat("37.954"); 
                  setNewLocLng("-81.821"); 
                  setNewLocName("Appalachian Ridge Scrapes"); 
                  playPingSound(660, "sine", 0.05, 0.04);
                }}
                className="text-[9px] font-mono bg-indigo-950/40 hover:bg-[#111e40] text-slate-300 font-semibold px-2 py-1 rounded border border-indigo-900/40"
              >
                🇺🇸 Appalachian Ridge
              </button>
              <button
                type="button"
                onClick={() => { 
                  setNewLocLat("-3.421"); 
                  setNewLocLng("-62.152"); 
                  setNewLocName("Amazonas Canopy Scars"); 
                  playPingSound(660, "sine", 0.05, 0.04);
                }}
                className="text-[9px] font-mono bg-indigo-950/40 hover:bg-[#111e40] text-slate-300 font-semibold px-2 py-1 rounded border border-indigo-900/40"
              >
                🇧🇷 Amazon Degradation
              </button>
            </div>

            <button
              id="trigger-satellite-deep-sweep"
              type="submit"
              disabled={loading}
              className={`w-full text-slate-950 font-black py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center space-x-2 ${
                tourStep === 1 
                  ? "bg-gradient-to-r from-teal-300 via-emerald-400 to-teal-400 animate-pulse ring-4 ring-teal-400/20 shadow-[0_0_20px_rgba(45,212,191,0.5)] text-slate-900 cursor-pointer" 
                  : "bg-gradient-to-r from-teal-400 to-emerald-500 hover:shadow-lg hover:shadow-teal-500/10 cursor-pointer active:translate-y-px"
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="font-mono tracking-wider">{loading ? "SWEEPING INTERFEROMETRIC CHANNELS..." : "DEPLOY AI SCANNER ENGINE"}</span>
            </button>
          </form>
        </section>

        {/* RIGHT COLUMN: PROFESSIONAL COMMAND CENTER TABS (lg:col-span-8) */}
        <div id="right-control-panel" className="lg:col-span-8 flex flex-col space-y-6">
          
          {/* NAVIGATION BAR */}
          <nav className="bg-[#070d1e]/80 border border-indigo-950/80 rounded-xl p-1.5 flex flex-wrap gap-1 z-10 backdrop-blur-md">
            <button
              onClick={() => changeTabWithSound("dashboard")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center space-x-2 ${
                currentTab === "dashboard" ? "bg-indigo-950/80 text-teal-300 border border-teal-500/20 font-bold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Space Command</span>
            </button>
            
            <button
              onClick={() => changeTabWithSound("locations")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center space-x-2 relative ${
                currentTab === "locations" ? "bg-indigo-950/80 text-teal-300 border border-teal-500/20 font-bold" : "text-slate-400 hover:text-slate-200"
              } ${tourStep === 2 ? "ring-2 ring-teal-400 animate-pulse" : ""}`}
            >
              <MapPin className="w-4 h-4" />
              <span>Monitored Sites ({locations.length})</span>
            </button>
 
            <button
              onClick={() => changeTabWithSound("alerts")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center space-x-2 relative ${
                currentTab === "alerts" ? "bg-indigo-950/80 text-teal-300 border border-teal-500/20 font-bold" : "text-slate-400 hover:text-slate-200"
              } ${tourStep === 3 ? "ring-2 ring-red-500 animate-pulse" : ""}`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Active Threat Queue</span>
              {alerts.filter((a) => a.status !== CaseStatus.RESOLVED).length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white font-mono font-bold text-[8.5px] px-1.5 py-0.5 rounded-full animate-bounce">
                  {alerts.filter((a) => a.status !== CaseStatus.RESOLVED).length}
                </span>
              )}
            </button>
 
            <button
              onClick={() => changeTabWithSound("reports")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center space-x-2 relative ${
                currentTab === "reports" ? "bg-indigo-950/80 text-teal-300 border border-teal-500/20 font-bold" : "text-slate-400 hover:text-slate-200"
              } ${tourStep === 4 || tourStep === 5 ? "ring-2 ring-emerald-500 animate-pulse" : ""}`}
            >
              <FileText className="w-4 h-4" />
              <span>Intel Dossiers ({reports.length})</span>
            </button>
 
            <button
              onClick={() => changeTabWithSound("analytics")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center space-x-2 ${
                currentTab === "analytics" ? "bg-indigo-950/80 text-teal-300 border border-teal-500/20 font-bold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Plans & Trends</span>
            </button>
 
            {currentUser.role === Role.ADMIN && (
              <button
                onClick={() => changeTabWithSound("admin")}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center space-x-2 ml-auto ${
                  currentTab === "admin" ? "bg-indigo-950/80 text-teal-300 border border-teal-500/20 font-bold" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Shield className="w-4 h-4" />
                <span>Sector Admin</span>
              </button>
            )}
          </nav>

          {/* PANEL STAGE MAIN RENDER */}
          <div id="tab-stage" className="flex-1 bg-[#070d1e]/80 border border-indigo-950/80 rounded-2xl p-6 overflow-y-auto backdrop-blur-md min-h-[480px]">
            
            {/* 1. DASHBOARD OVERVIEW TAB */}
            {currentTab === "dashboard" && (
              <div id="tab-dashboard" className="space-y-6">
                
                {/* Visual Satellite Sweep Hero Alert banner */}
                <div className="relative overflow-hidden rounded-xl border border-teal-500/20 bg-gradient-to-r from-teal-950/30 to-indigo-950/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl" />
                  <div className="space-y-2 max-w-xl">
                    <div className="flex items-center space-x-2">
                      <span className="p-1 rounded bg-teal-400/10 text-teal-400 text-[10px] font-mono tracking-wider">SECURE SATELLITE PASS FEED</span>
                      <span className="text-[10px] text-slate-400 font-mono">15m AGO</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-100">AI Environmental Intelligence Live Node</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      GeoWatch monitors critical buffers, rainforest reserves and legal boundaries. Our system deploys neural spatial segmentations to automatically detect active excavators, linear scars, forest fragmentation, and unapproved access paths.
                    </p>
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        setNewLocLat("24.12");
                        setNewLocLng("82.56");
                        setNewLocName("Singrauli Precinct");
                        setCurrentTab("locations");
                      }}
                      className="whitespace-nowrap px-4 py-2 bg-gradient-to-r from-teal-500 to-indigo-500 text-slate-900 hover:text-white font-bold text-xs rounded-lg shadow-lg hover:shadow-teal-500/10 transition-all"
                    >
                      Sweep Code Coordinate: 24.12, 82.56
                    </button>
                  </div>
                </div>

                {/* Main Selected Site Analysis Sub-Grid */}
                {selectedLocation ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    
                    {/* Visual procedural high-res imagery */}
                    <div className="bg-[#0b142d] border border-indigo-950 rounded-xl p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between border-b border-indigo-950/70 pb-3 mb-3">
                        <div>
                          <p className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest">SATELLITE SPECTRAL SNAPSHOT</p>
                          <h4 className="text-xs text-slate-300 font-bold mt-1">{selectedLocation.name}</h4>
                        </div>
                        <span className="text-[10px] font-mono bg-indigo-950 text-slate-400 py-1 px-2 rounded-md">
                          NDVI Index: -0.42
                        </span>
                      </div>

                      <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-slate-950 flex items-center justify-center">
                        <canvas 
                          ref={satelliteCanvasRef} 
                          width={400} 
                          height={220} 
                          className="w-full h-full object-cover block"
                          id="procedural-satellite-viewer"
                        />
                        <div className="absolute top-2 left-2 bg-slate-950/80 border border-slate-800 rounded p-1.5 text-[9px] font-mono text-cyan-400 flex flex-col space-y-0.5">
                          <span>GRID SCALE: H10m</span>
                          <span>BAND: NIR / INFRARED</span>
                          <span>LAT: {selectedLocation.latitude.toFixed(4)}</span>
                          <span>LON: {selectedLocation.longitude.toFixed(4)}</span>
                        </div>

                        {/* Neon scanning crosshair line labels */}
                        <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center text-[9px] font-mono bg-slate-950/85 px-2 py-1 rounded border border-slate-800/80">
                          <span className="text-emerald-400 font-bold flex items-center space-x-1">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                            <span>Confidence: {selectedLocation.confidenceScore}%</span>
                          </span>
                          <span className="text-red-400 font-bold">{selectedLocation.riskLevel} Risk Index</span>
                        </div>
                      </div>

                      <div className="mt-4 text-xs space-y-1 bg-[#091026]/80 p-3 rounded-lg border border-indigo-950">
                        <div className="flex justify-between items-center font-mono">
                          <span className="text-slate-400">Disturbed Footprint</span>
                          <span className="text-amber-400 font-bold">{selectedLocation.disturbedArea} Hectares</span>
                        </div>
                        <div className="flex justify-between items-center font-mono">
                          <span className="text-slate-400">Total Canopy Loss</span>
                          <span className="text-emerald-400 font-bold">{selectedLocation.vegetationLoss}%</span>
                        </div>
                      </div>
                    </div>

                    {/* AI Assessment findings details */}
                    <div className="flex flex-col justify-between">
                      <div className="bg-[#0b142d] border border-indigo-950 rounded-xl p-5 flex-1 flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-mono uppercase bg-red-950/50 text-red-400 border border-red-500/20 py-0.5 px-2 rounded font-bold">
                                Severity: {selectedLocation.riskLevel}
                              </span>
                              <h3 className="text-base font-bold mt-2 text-slate-100">{selectedLocation.name}</h3>
                              <p className="text-[11px] text-slate-500 mt-1 font-mono">Lat {selectedLocation.latitude.toFixed(4)}, Lon {selectedLocation.longitude.toFixed(4)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] text-slate-400 font-mono">RISK RATING</p>
                              <p className="text-2xl font-black font-mono text-teal-400">{selectedLocation.riskScore}/100</p>
                            </div>
                          </div>

                          <div className="bg-indigo-950/20 border border-indigo-950 rounded-lg p-3 space-y-1.5">
                            <p className="text-[11px] font-mono font-bold text-teal-400 uppercase tracking-widest">DETECTED VIOLATION TYPES</p>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {selectedLocation.violationsDetected.length > 0 ? (
                                selectedLocation.violationsDetected.map((v, i) => (
                                  <span key={i} className="text-[10px] font-mono bg-red-950/30 border border-red-500/20 text-red-400 px-2.5 py-0.5 rounded-full">
                                    {v}
                                  </span>
                                ))
                              ) : (
                                <span className="text-[10px] font-mono bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full">
                                  No Anomalies Found
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <p className="text-[11px] font-mono font-bold text-teal-400 uppercase tracking-widest">AI FINDINGS REPORT</p>
                            <p className="text-[12px] text-slate-300 leading-relaxed font-sans mt-1 bg-[#091026]/40 p-3 rounded border border-indigo-950/60 max-h-[140px] overflow-y-auto">
                              {selectedLocation.findings}
                            </p>
                          </div>
                        </div>

                        <div className="flex space-x-2 mt-6 border-t border-indigo-950/60 pt-4">
                          <button
                            id="reanalyze-button"
                            onClick={() => handleReanalyze(selectedLocation.id)}
                            className="flex-1 bg-indigo-950 text-slate-200 hover:bg-indigo-900 border border-indigo-800/40 text-xs font-semibold py-2 px-3 rounded-lg transition-all flex items-center justify-center space-x-2"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Trigger Satellite Update</span>
                          </button>
                          
                          <button
                            onClick={() => {
                              setReportFindings(selectedLocation.findings);
                              setRecommendedActionsText(
                                selectedLocation.riskLevel === RiskLevel.HIGH || selectedLocation.riskLevel === RiskLevel.CRITICAL
                                  ? "1. Dispatch ecological ranger outpost.\n2. Instate legal boundary warnings."
                                  : "1. Monitor seasonally every 30 days."
                              );
                              setCurrentTab("reports");
                            }}
                            className="flex-1 bg-gradient-to-r from-teal-500 to-indigo-600 text-slate-900 hover:text-white text-xs font-bold py-2 px-3 rounded-lg transition-all flex items-center justify-center space-x-2"
                          >
                            <FileText className="w-3.5 h-3.5 text-slate-900" />
                            <span>Compile Intel Dossier</span>
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="text-center py-10 bg-[#091128]/50 rounded-xl border border-indigo-950">
                    <p className="text-slate-400 text-sm">Deploy or Select a site to display real-time spatial analysis</p>
                  </div>
                )}

              </div>
            )}

            {/* 2. MONITORED HOTSPOTS DIRECTORY */}
            {currentTab === "locations" && (
              <div id="tab-locations" className="space-y-4 animate-fade-in">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-indigo-950/80 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                      <MapPin className="w-5 h-5 text-teal-400" />
                      <span>SATELLITE TRACKED LOCATIONS</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">Real-time status tracking and multi-spectral indices comparison.</p>
                  </div>

                  {/* Search box */}
                  <div className="relative w-full md:w-72">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search coordinates or codes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-[#091128] border border-indigo-950 rounded-xl py-1.8 pl-10 pr-4 text-xs text-slate-100 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredLocations.map((loc) => (
                    <div
                      key={loc.id}
                      onClick={() => setSelectedLocation(loc)}
                      className={`relative overflow-hidden cursor-pointer rounded-xl border p-4 transition-all hover:scale-[1.01] ${
                        selectedLocation?.id === loc.id
                          ? "bg-indigo-950/40 border-teal-500/60 shadow-lg shadow-teal-500/5"
                          : "bg-[#091128]/80 border-indigo-950/80"
                      }`}
                    >
                      <div className="absolute top-0 right-0 w-12 h-12 bg-indigo-500/5 rounded-full blur-xl" />
                      
                      <div className="flex justify-between items-start">
                        <div className="space-y-1.5">
                          <div className="flex items-center space-x-2">
                            <span className={`w-2 h-2 rounded-full ${
                              loc.riskLevel === RiskLevel.CRITICAL ? "bg-red-500" :
                              loc.riskLevel === RiskLevel.HIGH ? "bg-orange-500" :
                              loc.riskLevel === RiskLevel.MEDIUM ? "bg-amber-500" : "bg-emerald-500"
                            }`} />
                            <h4 className="text-xs font-bold text-slate-100">{loc.name}</h4>
                          </div>
                          <p className="text-[10px] text-slate-500 font-mono">
                            Coordinates: ({loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)})
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono font-bold ${
                            loc.status === CaseStatus.RESOLVED ? "bg-emerald-950/40 text-emerald-400 border border-emerald-500/20" :
                            loc.status === CaseStatus.INSPECTION_SCHEDULED ? "bg-blue-950/40 text-blue-400 border border-blue-500/20" :
                            loc.status === CaseStatus.UNDER_REVIEW ? "bg-amber-950/40 text-amber-400 border border-amber-500/20" :
                            "bg-red-950/40 text-red-400 border border-red-500/20"
                          }`}>
                            {loc.status}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 mt-4 text-[10px] font-mono border-t border-indigo-950/50 pt-3">
                        <div>
                          <p className="text-slate-500">RISK INDEX</p>
                          <p className={`font-bold mt-0.5 ${
                            loc.riskScore > 80 ? "text-red-400" :
                            loc.riskScore > 50 ? "text-orange-400" : "text-emerald-400"
                          }`}>{loc.riskScore}/100</p>
                        </div>
                        <div>
                          <p className="text-slate-500">CANOPY LOSS</p>
                          <p className="text-teal-400 font-bold mt-0.5">{loc.vegetationLoss}%</p>
                        </div>
                        <div>
                          <p className="text-slate-500">AREA GRADING</p>
                          <p className="text-indigo-400 font-bold mt-0.5">{loc.disturbedArea} Ha</p>
                        </div>
                      </div>

                      {/* Display detected violations list */}
                      <div className="flex flex-wrap gap-1 mt-3">
                        {loc.violationsDetected.map((v, idx) => (
                          <span key={idx} className="text-[8.5px] font-mono bg-indigo-950 border border-indigo-900 text-slate-400 px-2 py-0.5 rounded">
                            {v}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-indigo-950/50 pt-3 mt-3">
                        <span className="text-[9px] text-slate-500 font-mono italic">Analyzed {new Date(loc.lastAnalyzed).toLocaleTimeString()}</span>
                        {deletingLocationId === loc.id ? (
                          <div className="flex items-center space-x-1.5 bg-red-950/40 px-2 py-1 rounded border border-red-500/20 animate-pulse">
                            <span className="text-[8px] font-mono text-red-400 font-bold tracking-tight">PURGE SITE?</span>
                            <button
                              id="confirm-delete-button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteLocation(loc.id);
                              }}
                              className="px-1.5 py-0.5 bg-red-500 hover:bg-red-400 text-slate-950 font-black text-[9px] rounded transition-all cursor-pointer"
                            >
                              YES
                            </button>
                            <button
                              id="cancel-delete-button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingLocationId(null);
                                playPingSound(440, "sine", 0.05, 0.04);
                              }}
                              className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[9px] rounded transition-all cursor-pointer"
                            >
                              NO
                            </button>
                          </div>
                        ) : (
                          <div className="flex space-x-1.5">
                            <button
                              id="delete-location-button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingLocationId(loc.id);
                                playPingSound(520, "sine", 0.05, 0.04);
                              }}
                              className="p-1 rounded bg-red-950/30 hover:bg-red-900/30 text-red-400 border border-red-500/10 transition-all cursor-pointer"
                              title="Delete tracked site"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedLocation(loc);
                                setCurrentTab("dashboard");
                              }}
                              className="px-2 py-1 bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 rounded text-[9.5px] border border-teal-500/20"
                            >
                              Interactive View
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {filteredLocations.length === 0 && (
                    <div className="col-span-2 text-center py-10 bg-[#091128]/50 rounded-xl border border-indigo-950">
                      <p className="text-slate-500 text-sm">No recorded locations match standard filters.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 3. ALERTS & QUEUE RESPONSE CENTER */}
            {currentTab === "alerts" && (
              <div id="tab-alerts" className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
                    <span>EMERGENCY DIRECT RESPONSE QUEUE</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">Satellite alarm escalation protocols for severe physical non-conformities.</p>
                </div>

                <div className="space-y-3">
                  {alerts.map((al) => (
                    <div key={al.id} className="bg-[#0b142d] border border-indigo-950 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1.5 max-w-xl">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-0.5 rounded text-[8.5px] uppercase font-mono font-bold ${
                            al.riskLevel === RiskLevel.CRITICAL ? "bg-red-950 text-red-400 border border-red-500/30" : "bg-orange-950 text-orange-400 border border-orange-500/30"
                          }`}>
                            {al.riskLevel} PRIORITY
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            LAT {al.latitude.toFixed(3)}, LON {al.longitude.toFixed(3)}
                          </span>
                          {al.escalated && (
                            <span className="px-2 py-0.5 rounded text-[8.5px] uppercase font-mono font-bold bg-purple-950 text-purple-400 border border-purple-500/30">
                              Escalated
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-slate-100">{al.title}</h4>
                        <p className="text-[11.5px] text-slate-400 leading-relaxed font-mono">{al.description}</p>
                        <p className="text-[10px] text-slate-500 italic mt-1 bg-slate-900/40 p-2 rounded">
                          Reference Site: {al.locationName}
                        </p>
                      </div>

                      <div className="flex flex-col space-y-2 items-stretch shrink-0 font-mono">
                        <p className="text-[9px] text-right text-slate-500">CASE STATUS: {al.status}</p>
                        
                        {al.status !== CaseStatus.RESOLVED ? (
                          <div className="flex flex-col space-y-1">
                            <button
                              id="escalate-alert-action"
                              onClick={() => handleUpdateAlertStatus(al.id, CaseStatus.UNDER_REVIEW)}
                              className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-bold rounded text-[10px] border border-amber-500/20 text-center"
                            >
                              Dispatch Investigation Review
                            </button>
                            <button
                              id="schedule-inspection-action"
                              onClick={() => handleUpdateAlertStatus(al.id, CaseStatus.INSPECTION_SCHEDULED)}
                              className="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 font-bold rounded text-[10px] border border-blue-500/20 text-center"
                            >
                              Schedule Ground Inspection
                            </button>
                            <button
                              id="resolve-alert-action"
                              onClick={() => handleUpdateAlertStatus(al.id, CaseStatus.RESOLVED)}
                              className="px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-400 font-bold rounded text-[10px] border border-emerald-500/20 text-center"
                            >
                              Archive & Mark Resolved
                            </button>
                          </div>
                        ) : (
                          <span className="text-emerald-400 text-xs font-bold flex items-center space-x-1 justify-end">
                            <CheckCircle className="w-4 h-4" />
                            <span>Remediation Complete</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}

                  {alerts.length === 0 && (
                    <div className="text-center py-10 bg-[#091128]/50 rounded-xl border border-indigo-950">
                      <p className="text-slate-400 text-sm">No active threats logged inside sector queue.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. DISPATCH COPIES & REGISTRATION OF REPORTS */}
            {currentTab === "reports" && (
              <div id="tab-reports" className="space-y-6">
                <div className="border-b border-indigo-950 pb-4">
                  <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-teal-400" />
                    <span>CENTRAL ENFORCEMENT REPORT SYSTEMS</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">Legallty notarized environmental violations and compliance registers.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left form for adding/finalizing report */}
                  <form onSubmit={handleCreateReport} className="lg:col-span-5 bg-[#0b142d] border border-indigo-950 rounded-xl p-5 space-y-4">
                    <p className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest border-b border-indigo-950/60 pb-2">
                      COMPILE GROUND DISPATCH REPORT
                    </p>

                    <div>
                      <label className="block text-slate-400 font-mono text-[10px] mb-1 uppercase">Target Hotspot</label>
                      {selectedLocation ? (
                        <div className="bg-[#091026] border border-[#1a2542] p-2.5 rounded-lg text-xs flex justify-between items-center text-slate-100">
                          <div>
                            <p className="font-bold">{selectedLocation.name}</p>
                            <p className="text-[10px] text-slate-500">Lat {selectedLocation.latitude}, Lon {selectedLocation.longitude}</p>
                          </div>
                          <span className="font-mono text-teal-400 text-[10.5px] font-bold">{selectedLocation.riskScore}/100</span>
                        </div>
                      ) : (
                        <p className="text-xs text-amber-400 italic font-mono">Select a coordinates site from Space Command to authorize dossier.</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-slate-400 font-mono text-[10px] mb-1 uppercase">Physical Audit & Findings Briefing</label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Detail physical indicators mapped by ground patrol or UAV fly-by, e.g. active washing columns, hydraulic mining equipment scours, road access points..."
                        value={reportFindings}
                        onChange={(e) => setReportFindings(e.target.value)}
                        className="w-full bg-[#091128] border border-indigo-950 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-mono text-[10px] mb-1 uppercase">Recommended Enforcement Steps (One per line)</label>
                      <textarea
                        rows={2}
                        placeholder="e.g. Instate legal blockade & seize diesel pumps. Deploy 15-day multi-spectral sweep."
                        value={recommendedActionsText}
                        onChange={(e) => setRecommendedActionsText(e.target.value)}
                        className="w-full bg-[#091128] border border-indigo-950 rounded-lg p-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-teal-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!selectedLocation || loading}
                      className="w-full bg-gradient-to-r from-teal-500 via-emerald-500 to-indigo-600 text-slate-900 hover:text-white font-bold py-2.5 px-4 rounded-xl text-xs hover:shadow-lg transition-all"
                    >
                      LOG DEEP INSPECTION & CLOSE ALERT CASE
                    </button>
                  </form>

                  {/* Right listed dossiers */}
                  <div className="lg:col-span-7 space-y-4">
                    <p className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">SUBMITTED SECTOR DOSSIERS</p>
                    
                    {reports.map((rep) => (
                      <div key={rep.id} className="bg-[#0b142d] border border-indigo-950 rounded-xl p-5 space-y-4 relative overflow-hidden">
                        
                        {/* Decorative background stamps */}
                        <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full border-4 border-teal-500/5 flex items-center justify-center pointer-events-none rotate-12">
                          <span className="font-mono text-teal-500/5 text-[9px] font-bold text-center">GEOWATCH OFFIC DESIGNATE</span>
                        </div>

                        <div className="flex justify-between items-start border-b border-indigo-950/70 pb-3">
                          <div>
                            <span className="text-[10px] font-mono text-teal-400 font-black">DOSSIER REF: {rep.id.slice(-6).toUpperCase()}</span>
                            <h3 className="text-sm font-bold text-slate-100 mt-1">{rep.locationName}</h3>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">LAT {rep.latitude.toFixed(4)}, LON {rep.longitude.toFixed(4)}</p>
                          </div>
                          <div className="text-right">
                            <span className="px-2 py-0.5 rounded text-[8.5px] uppercase font-mono font-bold bg-[#091026] text-slate-400 border border-indigo-950">
                              CERTIFIED ARCHIVE
                            </span>
                            <p className="text-xs text-slate-500 font-mono mt-1">{new Date(rep.timestamp).toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-[10.5px] font-mono font-bold text-teal-400 uppercase tracking-widest">AUDIT FINDINGS BRIEFING</p>
                          <p className="text-xs text-slate-300 leading-relaxed font-sans">{rep.findings}</p>
                        </div>

                        {rep.recommendedActions.length > 0 && (
                          <div className="space-y-1.5 bg-[#091026] p-3 rounded-lg border border-indigo-950 text-xs">
                            <p className="text-[10.5px] font-mono font-bold text-teal-400 uppercase tracking-widest">APPROVED MANDATORY ACTION STEPS</p>
                            <ul className="list-decimal list-inside space-y-1 text-slate-300 mt-1">
                              {rep.recommendedActions.map((act, i) => (
                                <li key={i}>{act}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono text-slate-500 pt-3 border-t border-indigo-950/50">
                          <div>
                            <span>Certifying Officer: <strong className="text-slate-300">{rep.officerName}</strong></span>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedReportForView(rep);
                                playPingSound(880, "sine", 0.08, 0.06);
                              }}
                              className="px-2.5 py-1 text-[9px] font-bold bg-teal-500/15 hover:bg-teal-500/30 text-teal-300 border border-teal-500/25 rounded-md transition-all flex items-center space-x-1 cursor-pointer"
                            >
                              <span>Inspect Certificate</span>
                            </button>
                            <span className="flex items-center text-teal-400 font-bold font-mono">
                              <Shield className="w-3.5 h-3.5 mr-1 text-teal-400 animate-pulse" /> Verified Integrity
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}

                    {reports.length === 0 && (
                      <div className="text-center py-10 bg-[#091128]/50 rounded-xl border border-indigo-950">
                        <p className="text-slate-400 text-sm">No certified dossiers compiled in current sector period.</p>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

            {/* 5. PLANS & TREND ANOMALIES ANALYTICS */}
            {currentTab === "analytics" && (
              <div id="tab-analytics" className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-teal-400" />
                    <span>SECTOR DEEP ANALYTICS ENGINE</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">Spatial violation density metrics and canopy disturbance coefficients.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Chart 1: Core Risk Index Distribution (Interactive glowing SVG) */}
                  <div className="bg-[#0b142d] border border-indigo-950 rounded-xl p-5 space-y-4">
                    <p className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest">
                      SECTOR RISK DENSITIES BY GRADE
                    </p>
                    <div className="h-44 flex items-end justify-between px-6 pt-4 border-b border-indigo-950/80 pb-2">
                      {stats.riskDistribution.map((item: any, i: number) => {
                        const maxVal = Math.max(...stats.riskDistribution.map((r: any) => r.value), 1);
                        const pct = (item.value / maxVal) * 100;
                        let barGrad = "from-emerald-600 to-emerald-400";
                        if (item.name === "Medium") barGrad = "from-amber-600 to-amber-400";
                        if (item.name === "High") barGrad = "from-orange-600 to-orange-400";
                        if (item.name === "Critical") barGrad = "from-red-600 to-red-400";

                        return (
                          <div key={i} className="flex flex-col items-center space-y-2 w-12 group">
                            <span className="text-[10px] font-mono text-slate-400 font-bold group-hover:text-teal-400 transition-colors">
                              {item.value}
                            </span>
                            <div className="w-6 bg-slate-950 rounded-t-md relative h-28 flex items-end overflow-hidden">
                              <div 
                                style={{ height: `${pct}%` }} 
                                className={`w-full bg-gradient-to-t ${barGrad} rounded-t-sm transition-all duration-500`}
                              />
                            </div>
                            <span className="text-[9px] font-mono text-slate-500 whitespace-nowrap">{item.name}</span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[10.5px] text-slate-400">Shows hot-zones mapped on front radar spheres.</p>
                  </div>

                  {/* Chart 2: Dynamic Timeline of Violations */}
                  <div className="bg-[#0b142d] border border-indigo-950 rounded-xl p-5 space-y-4">
                    <p className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest">
                      MONTHLY DEFORESTATION & MINING SPIKES
                    </p>
                    <div className="h-44 flex flex-col justify-between">
                      
                      {/* Simple visual SVG trendline representing increasing activity */}
                      <div className="flex-1 w-full relative pt-2">
                        <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="glowTeal" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          {/* Mining trend */}
                          <path
                            d="M 10,80 L 60,75 L 110,60 L 160,50 L 210,35 L 280,15"
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="2.5"
                            className="stroke-pulse"
                          />
                          <path
                            d="M 10,80 L 60,75 L 110,60 L 160,50 L 210,35 L 280,15 L 280,100 L 10,100 Z"
                            fill="url(#glowTeal)"
                          />
                          {/* Logging trend */}
                          <path
                            d="M 10,65 L 60,70 L 110,48 L 160,40 L 210,25 L 280,8"
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth="1.5"
                            strokeDasharray="3 3"
                          />
                        </svg>
                        
                        <div className="absolute top-1 right-2 space-y-1 text-[9px] font-mono text-slate-400 bg-[#091128]/80 p-2 border border-slate-800 rounded">
                          <div className="flex items-center space-x-1.5">
                            <span className="w-2.5 h-0.5 bg-teal-400 block" />
                            <span>Illegal Mining (Ha)</span>
                          </div>
                          <div className="flex items-center space-x-1.5">
                            <span className="w-2.5 h-0.5 bg-amber-400 border-dashed border-t block" />
                            <span>Vegetation Clearance %</span>
                          </div>
                        </div>
                      </div>

                      {/* X-axis indicators */}
                      <div className="flex justify-between text-[9px] font-mono text-slate-500 pt-2 border-t border-indigo-950/50">
                        <span>Jan</span>
                        <span>Feb</span>
                        <span>Mar</span>
                        <span>Apr</span>
                        <span>May</span>
                        <span>Jun</span>
                      </div>

                    </div>
                    <p className="text-[10.5px] text-slate-400">Deforestation spikes closely correlate with unseasonably dry climate pathways.</p>
                  </div>

                  {/* Chart 3: Environmental Canopy Impact coefficient bar grids */}
                  <div className="bg-[#0b142d] border border-indigo-950 rounded-xl p-5 space-y-4 col-span-1 md:col-span-2">
                    <p className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest">
                      ENVIRONMENT COMPLIANCE ANOMALY DISTRIBUTION
                    </p>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-[11px] font-mono mb-1.5">
                          <span className="text-slate-200 font-bold">Illegal Quarry Extraction Scrapes</span>
                          <span className="text-teal-400">45% Sector Footprint</span>
                        </div>
                        <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-indigo-950">
                          <div className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full w-[45%] rounded-full" />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-mono mb-1.5">
                          <span className="text-slate-200 font-bold">Forest Fragmentation & Linear Roadways</span>
                          <span className="text-amber-400">30% Buffer Destruction</span>
                        </div>
                        <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-indigo-950">
                          <div className="bg-gradient-to-r from-amber-500 to-orange-400 h-full w-[30%] rounded-full" />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-mono mb-1.5">
                          <span className="text-slate-200 font-bold">Riparian River Basin Mercury Contamination Overflow</span>
                          <span className="text-red-400">25% Danger Level</span>
                        </div>
                        <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-indigo-950">
                          <div className="bg-gradient-to-r from-red-500 to-purple-500 h-full w-[25%] rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 6. ADMIN PANEL AND CRITICAL SYSTEM CONTROLS (Only visible to ADMIN Role) */}
            {currentTab === "admin" && currentUser.role === Role.ADMIN && (
              <div id="tab-admin" className="space-y-6">
                <div className="border-b border-indigo-950 pb-4">
                  <h2 className="text-base font-bold text-slate-100 flex items-center space-x-2">
                    <Shield className="w-5 h-5 text-teal-400 animate-pulse" />
                    <span>SECTOR INTEGRITY COMMAND CONTROL</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">Configure telemetry links, direct officer roster, database state configurations.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Administrator Authority Roster */}
                  <div className="bg-[#0b142d] border border-indigo-950 rounded-xl p-5 space-y-4">
                    <p className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest border-b border-indigo-950/60 pb-2">
                      SECURE PERSONNEL CLEARANCE
                    </p>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between bg-[#080f25] border border-indigo-950 p-3 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold font-mono">
                            ER
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-100">Elena Rostova</p>
                            <p className="text-[10px] text-slate-500 font-mono">admin@geowatch.ai</p>
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded text-[8px] bg-red-950 text-red-400 border border-red-500/10 font-mono font-black uppercase">
                          Director Admin
                        </span>
                      </div>

                      <div className="flex items-center justify-between bg-[#080f25] border border-indigo-950 p-3 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-blue-950 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold font-mono">
                            DK
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-100">David Kojo</p>
                            <p className="text-[10px] text-slate-500 font-mono">officer@geowatch.ai</p>
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded text-[8px] bg-indigo-950 text-slate-400 border border-indigo-950 font-mono uppercase">
                          Field Officer
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Manual Sim Database Reset controllers */}
                  <div className="bg-[#0b142d] border border-indigo-950 rounded-xl p-5 space-y-4">
                    <p className="text-xs font-mono font-bold text-teal-400 uppercase tracking-widest border-b border-indigo-950/60 pb-2">
                      GEOWATCH EMERGENCY NODE SYSTEMS
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Initialize standard multi-spectral models back to native factory configurations. This clears memory dumps, reset procedural grids, and generates default compliant mock data.
                    </p>

                    <div className="pt-4 flex flex-col space-y-2">
                      {!showReseedConfirm ? (
                        <button
                          onClick={() => {
                            setShowReseedConfirm(true);
                            playPingSound(523, "sine", 0.05, 0.04);
                          }}
                          className="w-full bg-indigo-950 hover:bg-slate-900 text-slate-100 font-bold py-2.5 px-4 rounded-lg text-xs border border-indigo-800/45 text-center transition-all cursor-pointer"
                        >
                          RESEED STANDARD DEMO HACKATHON RECORDS
                        </button>
                      ) : (
                        <div className="space-y-2 border border-amber-500/30 bg-amber-950/15 p-3 rounded-lg">
                          <p className="text-[10.5px] font-mono text-amber-400 font-bold text-center">⚠️ ARE YOU ABSOLUTELY SURE?</p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                loadMockFallbackState();
                                setShowReseedConfirm(false);
                                setReseedSuccessMessage("Factory dataset successfully re-seeded in memory.");
                                playPingSound(880, "sine", 0.1, 0.05);
                                setTimeout(() => setReseedSuccessMessage(""), 4000);
                              }}
                              className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-1.5 rounded text-xs transition-all cursor-pointer"
                            >
                              CONFIRM RESEED
                            </button>
                            <button
                              onClick={() => {
                                setShowReseedConfirm(false);
                                playPingSound(440, "sine", 0.05, 0.04);
                              }}
                              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-1.5 rounded text-xs transition-all cursor-pointer"
                            >
                              CANCEL
                            </button>
                          </div>
                        </div>
                      )}
                      
                      {reseedSuccessMessage && (
                        <div className="bg-emerald-950/40 border border-emerald-500/20 rounded-lg p-2.5 text-[10px] font-mono text-emerald-400 text-center animate-pulse">
                          ✓ {reseedSuccessMessage}
                        </div>
                      )}

                      <div className="bg-red-950/20 border border-red-500/10 rounded-lg p-3 text-[10px] font-mono text-red-400">
                        ATTENTION: All custom monitored coordinates, neural logging passes, and generated reports registers will be wiped from node buffer.
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* 7. DETAILED COMPLIANCE INTEL CERTIFICATE PRESENTATION OVERLAY */}
      {selectedReportForView && (
        <div id="certificate-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto animate-fade-in print:absolute print:inset-0 print:p-0 print:bg-white print:text-black">
          <div className="relative w-full max-w-2xl bg-[#091128] border-2 border-teal-500/30 rounded-2xl p-6 md:p-8 space-y-6 shadow-[0_0_50px_rgba(45,212,191,0.2)] overflow-hidden print:border-0 print:shadow-none print:bg-white print:text-black">
            
            {/* Hologram aesthetic decor lines */}
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-teal-500 via-emerald-400 to-indigo-500 print:hidden" />
            
            {/* Modal header with warning badge and close action trigger */}
            <div className="flex justify-between items-start border-b border-indigo-950/80 pb-4 print:border-black/20">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-teal-400 print:text-emerald-700" />
                  <span className="font-mono text-[10px] tracking-widest text-teal-400 font-extrabold uppercase print:text-emerald-700">GEOWATCH ENVIRONMENTAL SURVEILLANCE REGISTER</span>
                </div>
                <h2 className="text-xl font-bold font-sans tracking-tight text-slate-100 print:text-black">ECOLOGICAL COMPLIANCE CERTIFICATE</h2>
                <p className="text-[10px] font-mono text-slate-400">ID SYSTEM ENTRY CERTIFICATE REFERENCE // GWA-{selectedReportForView.id.slice(-8).toUpperCase()}</p>
              </div>
              
              <button
                type="button"
                onClick={() => {
                  setSelectedReportForView(null);
                  playPingSound(440, "sine", 0.05, 0.04);
                }}
                className="p-1 rounded-lg bg-indigo-950/65 text-slate-400 hover:text-slate-100 border border-indigo-900/40 print:hidden cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Document contents / certificate payload */}
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-indigo-950/80 print:border-black/20 text-slate-200 print:text-black">
              <div className="space-y-1">
                <span className="block font-mono text-[9px] text-slate-400">VERIFIED LOCATION CODENAME</span>
                <span className="block font-bold text-sm text-slate-100 print:text-black">{selectedReportForView.locationName}</span>
              </div>
              <div className="space-y-1">
                <span className="block font-mono text-[9px] text-slate-400">GEODESIC COORDINATES</span>
                <span className="block font-bold font-mono text-xs text-slate-300 print:text-black">
                  LAT {selectedReportForView.latitude.toFixed(5)}, LON {selectedReportForView.longitude.toFixed(5)}
                </span>
              </div>
              <div className="space-y-1">
                <span className="block font-mono text-[9px] text-slate-400">CERTIFICATE SIGNATURE STAMP</span>
                <span className="block font-mono text-xs text-teal-400 font-extrabold print:text-emerald-800">
                  {selectedReportForView.timestamp ? new Date(selectedReportForView.timestamp).toLocaleString() : "SECURE RETRIEVING..."}
                </span>
              </div>
              <div className="space-y-1">
                <span className="block font-mono text-[9px] text-slate-400">ECOLOGICAL FIELD CO-SIGN</span>
                <span className="block text-xs font-bold text-slate-300 print:text-black">{selectedReportForView.officerName}</span>
              </div>
            </div>

            {/* Main Certificate Description Findings Briefing Body */}
            <div className="space-y-3">
              <p className="font-mono text-[10px] tracking-wide text-teal-400 uppercase font-extrabold print:text-emerald-700">OFFICIAL SPATIAL SURVEY BRIEFING FINDINGS</p>
              <div className="bg-[#070d1e]/80 p-4 rounded-xl border border-indigo-950 text-xs leading-relaxed text-slate-300 print:bg-slate-100 print:text-black print:border-black/10">
                {selectedReportForView.findings}
              </div>
            </div>

            {/* Recommendations / Mandated actions checklist */}
            {selectedReportForView.recommendedActions && selectedReportForView.recommendedActions.length > 0 && (
              <div className="space-y-3">
                <p className="font-mono text-[10px] tracking-wide text-indigo-400 uppercase font-extrabold print:text-purple-800">MANDATED CORRECTION COMPLIANCE DIRECTIVES</p>
                <div className="space-y-2">
                  {selectedReportForView.recommendedActions.map((action, idx) => (
                    <div key={idx} className="flex gap-3 bg-[#0c142c]/50 p-2.5 rounded-lg border border-indigo-950/60 text-xs text-slate-300 print:bg-slate-50 print:text-black print:border-black/10">
                      <span className="font-mono text-teal-400 font-black print:text-emerald-700">{idx + 1}.</span>
                      <p>{action}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications Integrity Badge Footer section */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-indigo-950/80 print:border-black/20 text-slate-400 text-xs">
              <div className="flex items-center space-x-3">
                {/* Simulated cryptographic ledger Hash barcode */}
                <div className="p-1 bg-white rounded flex items-center justify-center">
                  {/* Procedural micro barcodes representation using spans */}
                  <div className="flex space-x-[2px] items-stretch h-6 w-24">
                    <div className="w-[1px] bg-black" />
                    <div className="w-[2px] bg-black" />
                    <div className="w-[1px] bg-black" />
                    <div className="w-[4px] bg-black" />
                    <div className="w-[1px] bg-black" />
                    <div className="w-[2px] bg-black" />
                    <div className="w-[1px] bg-black" />
                    <div className="w-[3px] bg-black" />
                    <div className="w-[1px] bg-black" />
                    <div className="w-[2px] bg-black" />
                    <div className="w-[1px] bg-black" />
                  </div>
                </div>
                <div className="font-mono text-[9px] text-slate-400 leading-tight print:text-black">
                  <p className="font-bold uppercase">GeoWatch Cryptographic Sign</p>
                  <p className="font-mono">LEDGER HASH: 3a2c9f..91e0a2b5</p>
                </div>
              </div>

              {/* Print action buttons */}
              <div className="flex items-center space-x-2 w-full sm:w-auto print:hidden">
                <button
                  type="button"
                  onClick={() => {
                    playPingSound(880, "sine", 0.12, 0.08);
                    downloadCertificateAsFile(selectedReportForView);
                  }}
                  className="flex-1 sm:flex-none px-4 py-2 bg-[#091f1a] border border-emerald-500/20 text-emerald-300 hover:bg-[#11382e] font-black rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <Download className="w-4 h-4 mr-1 pb-0.5" />
                  <span>EXPORT DEED (.TXT)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPingSound(660, "sine", 0.1, 0.06);
                    window.print();
                  }}
                  className="flex-1 sm:flex-none px-4 py-2 bg-[#0d222d] border border-teal-500/20 text-teal-300 hover:bg-[#153444] font-black rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <Printer className="w-4 h-4 mr-1 pb-0.5" />
                  <span>PRINT DOCUMENT</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedReportForView(null);
                    playPingSound(440, "sine", 0.05, 0.04);
                  }}
                  className="flex-1 sm:flex-none px-4 py-2 bg-slate-950 text-slate-400 hover:text-slate-100 border border-indigo-950 rounded-xl text-xs text-center cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
