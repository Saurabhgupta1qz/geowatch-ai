import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { analyzeLocationWithAI } from "./server/geminiService";
import { Role, RiskLevel, CaseStatus, MonitoredLocation, Alert, InspectionReport, User } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database State for Hackathon (Allows full interactivity with zero-config database startup)
let users: User[] = [
  { id: "u-1", name: "Elena Rostova", email: "admin@geowatch.ai", role: Role.ADMIN },
  { id: "u-2", name: "David Kojo", email: "officer@geowatch.ai", role: Role.OFFICER },
];

// Simple plaintext session store for Demo purposes
let loggedInUser: User | null = users[0]; // default to Elena (Admin) to ensure instant functional UI

let locations: MonitoredLocation[] = [
  {
    id: "loc-1",
    name: "Singrauli Open-Cast Mine Precinct",
    latitude: 24.12,
    longitude: 82.56,
    riskScore: 89,
    riskLevel: RiskLevel.HIGH,
    status: CaseStatus.PENDING,
    lastAnalyzed: new Date(Date.now() - 3600000 * 4).toISOString(), // 4h ago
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
    lastAnalyzed: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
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
    lastAnalyzed: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 days ago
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
  },
  {
    id: "loc-4",
    name: "Aberdare Buffer Farm Invaders",
    latitude: 1.352,
    longitude: 36.812,
    riskScore: 52,
    riskLevel: RiskLevel.MEDIUM,
    status: CaseStatus.RESOLVED,
    lastAnalyzed: new Date(Date.now() - 3600000 * 12).toISOString(), // 12h ago
    vegetationLoss: 12,
    disturbedArea: 5.2,
    violationsDetected: ["Land Encroachment"],
    findings: "Fencing extensions and temporary settlement foundations detected 450 meters within national reserve boundary. Immediate soil grading and localized crop canopy expansions documented.",
    confidenceScore: 89,
    historicalScoreTrend: [
      { timestamp: "2026-03-10", score: 20 },
      { timestamp: "2026-04-12", score: 38 },
      { timestamp: "2026-05-15", score: 52 },
      { timestamp: "2026-06-16", score: 52 },
    ]
  },
];

let alerts: Alert[] = [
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
  },
  {
    id: "alt-2",
    locationId: "loc-2",
    locationName: "Mahakam Basin Canopy Scars",
    latitude: -1.253,
    longitude: 116.142,
    title: "Thermal Burn Anomalies Detected",
    description: "MODIS thermal sensors register clustered high-temperature pixels indicative of active slash-and-burn woodland clearing in ecological reserve core.",
    riskLevel: RiskLevel.CRITICAL,
    status: CaseStatus.UNDER_REVIEW,
    timestamp: new Date(Date.now() - 7200000).toISOString(), // 2h ago
    escalated: true,
  },
  {
    id: "alt-3",
    locationId: "loc-3",
    locationName: "Tapajós Forest Gold Dredging",
    latitude: -4.267,
    longitude: -55.987,
    title: "Active Siltation Plume Escalation",
    description: "Suspended sediment analysis reveals turbidity readings increased 400% downstream from miners' hydraulic pump base coordinates.",
    riskLevel: RiskLevel.HIGH,
    status: CaseStatus.INSPECTION_SCHEDULED,
    timestamp: new Date(Date.now() - 3600000 * 20).toISOString(),
    escalated: false,
  }
];

let reports: InspectionReport[] = [
  {
    id: "rep-1",
    locationId: "loc-4",
    locationName: "Aberdare Buffer Farm Invaders",
    latitude: 1.352,
    longitude: 36.812,
    riskScore: 52,
    riskLevel: RiskLevel.MEDIUM,
    detectedViolations: ["Land Encroachment"],
    findings: "The localized encroachment by smallholders was physically mapped. Fences stretching 450m into the buffer zone were identified and dismantled during joint ranger patrols.",
    vegetationLoss: 12,
    disturbedArea: 5.2,
    recommendedActions: [
      "Instate permanent wire fences on reserve borders.",
      "Launch satellite tracking on immediate agricultural coordinates."
    ],
    officerName: "David Kojo",
    timestamp: new Date(Date.now() - 3600000 * 18).toISOString(),
    satelliteSnapshot: "/assets/sample_satellite_4.png"
  }
];

// AUTH REST ENDPOINTS
app.get("/api/auth/me", (req: Request, res: Response) => {
  res.json({ user: loggedInUser });
});

app.post("/api/auth/login", (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  // Find user by email or simple check
  let user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    // If not found, create a demo user with requested role or default Officer
    const role = email.includes("admin") ? Role.ADMIN : Role.OFFICER;
    const name = email.split("@")[0].split(".").map((str: string) => str.charAt(0).toUpperCase() + str.slice(1)).join(" ");
    user = {
      id: `u-${Date.now()}`,
      name: name || "Officer Agent",
      email: email.toLowerCase(),
      role: role
    };
    users.push(user);
  }

  loggedInUser = user;
  res.json({ status: "success", user });
});

app.post("/api/auth/signup", (req: Request, res: Response) => {
  const { name, email, role } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    loggedInUser = existing;
    return res.json({ status: "success", user: existing });
  }

  const newUser: User = {
    id: `u-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    role: role === Role.ADMIN ? Role.ADMIN : Role.OFFICER
  };

  users.push(newUser);
  loggedInUser = newUser;
  res.status(201).json({ status: "success", user: newUser });
});

app.post("/api/auth/logout", (req: Request, res: Response) => {
  loggedInUser = null;
  res.json({ status: "success" });
});

// DASHBOARD STATS
app.get("/api/dashboard/stats", (req: Request, res: Response) => {
  // Aggregate stats
  const totalMonitored = locations.length;
  const highRisk = locations.filter((l) => l.riskLevel === RiskLevel.HIGH || l.riskLevel === RiskLevel.CRITICAL).length;
  const activeAlertsCount = alerts.filter((a) => a.status !== CaseStatus.RESOLVED).length;
  const reportsCount = reports.length;

  // Violations list
  const allViolations: string[] = [];
  locations.forEach((l) => {
    l.violationsDetected.forEach((v) => {
      allViolations.push(v);
    });
  });
  const violationsCount = new Set(allViolations).size;

  // Analytics structures: Risk Distribution
  const riskLevels = [RiskLevel.LOW, RiskLevel.MEDIUM, RiskLevel.HIGH, RiskLevel.CRITICAL];
  const riskDistribution = riskLevels.map((lvl) => ({
    name: lvl,
    value: locations.filter((l) => l.riskLevel === lvl).length
  }));

  // Trend analysis (dummy seasonal mapping)
  const violationTrends = [
    { month: "Jan", mining: 12, logging: 30, encroachment: 15 },
    { month: "Feb", mining: 14, logging: 28, encroachment: 18 },
    { month: "Mar", mining: 25, logging: 35, encroachment: 24 },
    { month: "Apr", mining: 22, logging: 47, encroachment: 20 },
    { month: "May", mining: 34, logging: 52, encroachment: 32 },
    { month: "Jun", mining: 38, logging: 58, encroachment: 37 },
  ];

  const environmentalImpact = [
    { name: "Forest Canopy Slash", value: locations.reduce((acc, l) => acc + l.vegetationLoss, 0) / locations.length || 0 },
    { name: "Siltation Tails", value: 45 },
    { name: "Scraped Hectares", value: locations.reduce((acc, l) => acc + l.disturbedArea, 0) || 0 },
  ];

  res.json({
    totalMonitored,
    highRisk,
    activeAlerts: activeAlertsCount,
    reportsGenerated: reportsCount,
    environmentalViolations: violationsCount,
    riskDistribution,
    violationTrends,
    environmentalImpact
  });
});

// LOCATIONS & ANALYSIS
app.get("/api/locations", (req: Request, res: Response) => {
  res.json(locations);
});

app.post("/api/locations", async (req: Request, res: Response) => {
  const { name, latitude, longitude } = req.body;
  if (latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: "Latitude and longitude are required" });
  }

  const latNum = parseFloat(latitude);
  const lonNum = parseFloat(longitude);
  const locName = name || `Site [Lat ${latNum.toFixed(2)}, Lon ${lonNum.toFixed(2)}]`;

  try {
    const aiResult = await analyzeLocationWithAI(latNum, lonNum);

    const newLocation: MonitoredLocation = {
      id: `loc-${Date.now()}`,
      name: locName,
      latitude: latNum,
      longitude: lonNum,
      riskScore: aiResult.riskScore,
      riskLevel: aiResult.riskLevel,
      status: CaseStatus.PENDING,
      lastAnalyzed: new Date().toISOString(),
      vegetationLoss: aiResult.vegetationLoss,
      disturbedArea: aiResult.disturbedArea,
      violationsDetected: aiResult.violationsDetected,
      findings: aiResult.findings,
      confidenceScore: aiResult.confidenceScore,
      historicalScoreTrend: [
        { timestamp: "2026-04-12", score: Math.max(10, aiResult.riskScore - 30) },
        { timestamp: "2026-05-15", score: Math.max(10, aiResult.riskScore - 15) },
        { timestamp: "2026-06-16", score: aiResult.riskScore }
      ]
    };

    locations.unshift(newLocation);

    // If analyzed risk is High or Critical, generate an automatic alert
    if (newLocation.riskLevel === RiskLevel.HIGH || newLocation.riskLevel === RiskLevel.CRITICAL) {
      const newAlert: Alert = {
        id: `alt-${Date.now()}`,
        locationId: newLocation.id,
        locationName: newLocation.name,
        latitude: newLocation.latitude,
        longitude: newLocation.longitude,
        title: `Automated Threat Alert: ${newLocation.violationsDetected[0] || "Severe Activity"}`,
        description: `Satellite verification detected substantial ecological index deviations: ${newLocation.violationsDetected.join(", ")}. Immediate field survey prioritized.`,
        riskLevel: newLocation.riskLevel,
        status: CaseStatus.PENDING,
        timestamp: new Date().toISOString(),
        escalated: newLocation.riskLevel === RiskLevel.CRITICAL
      };
      alerts.unshift(newAlert);
    }

    res.status(201).json(newLocation);
  } catch (error: any) {
    res.status(500).json({ error: "AI Environmental Analysis Failed", details: error.message });
  }
});

// TRIGGER AI RE-ANALYSIS FOR EXISTENT SITE
app.post("/api/locations/:id/analyze", async (req: Request, res: Response) => {
  const { id } = req.params;
  const index = locations.findIndex((l) => l.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Location not found" });
  }

  const loc = locations[index];
  try {
    const aiResult = await analyzeLocationWithAI(loc.latitude, loc.longitude);
    loc.riskScore = aiResult.riskScore;
    loc.riskLevel = aiResult.riskLevel;
    loc.vegetationLoss = aiResult.vegetationLoss;
    loc.disturbedArea = aiResult.disturbedArea;
    loc.violationsDetected = aiResult.violationsDetected;
    loc.findings = aiResult.findings;
    loc.confidenceScore = aiResult.confidenceScore;
    loc.lastAnalyzed = new Date().toISOString();
    
    // Add point to trend
    const dateStr = new Date().toISOString().split("T")[0];
    loc.historicalScoreTrend.push({ timestamp: dateStr, score: aiResult.riskScore });

    // Enforce matching alerts
    if (loc.riskLevel === RiskLevel.HIGH || loc.riskLevel === RiskLevel.CRITICAL) {
      const existingAlert = alerts.find((a) => a.locationId === loc.id && a.status !== CaseStatus.RESOLVED);
      if (!existingAlert) {
        alerts.unshift({
          id: `alt-${Date.now()}`,
          locationId: loc.id,
          locationName: loc.name,
          latitude: loc.latitude,
          longitude: loc.longitude,
          title: `Threat Recheck Triggered: ${loc.violationsDetected[0] || "Heavy Activities"}`,
          description: `AI audit has refreshed risk profiles. Active changes: ${loc.violationsDetected.join(", ")}.`,
          riskLevel: loc.riskLevel,
          status: CaseStatus.PENDING,
          timestamp: new Date().toISOString(),
          escalated: loc.riskLevel === RiskLevel.CRITICAL
        });
      }
    }

    res.json(loc);
  } catch (error: any) {
    res.status(500).json({ error: "Re-analysis failed", details: error.message });
  }
});

app.delete("/api/locations/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  locations = locations.filter((l) => l.id !== id);
  alerts = alerts.filter((a) => a.locationId !== id);
  reports = reports.filter((r) => r.locationId !== id);
  res.json({ status: "success" });
});

// ALERTS & CASE WORKFLOWS
app.get("/api/alerts", (req: Request, res: Response) => {
  res.json(alerts);
});

app.patch("/api/alerts/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, escalated } = req.body;
  const alertIndex = alerts.findIndex((a) => a.id === id);
  if (alertIndex === -1) {
    return res.status(404).json({ error: "Alert not found" });
  }

  const alert = alerts[alertIndex];
  if (status !== undefined) {
    alert.status = status;
    // Sync matching location case status
    const loc = locations.find((l) => l.id === alert.locationId);
    if (loc) {
      loc.status = status;
    }
  }
  if (escalated !== undefined) {
    alert.escalated = escalated;
  }

  res.json(alert);
});

// REPORTS API
app.get("/api/reports", (req: Request, res: Response) => {
  res.json(reports);
});

app.post("/api/reports", (req: Request, res: Response) => {
  const { locationId, recommendedActions, findings } = req.body;
  const loc = locations.find((l) => l.id === locationId);
  if (!loc) {
    return res.status(404).json({ error: "Associated location not found" });
  }

  const officerName = loggedInUser?.name || "David Kojo";

  const newReport: InspectionReport = {
    id: `rep-${Date.now()}`,
    locationId: loc.id,
    locationName: loc.name,
    latitude: loc.latitude,
    longitude: loc.longitude,
    riskScore: loc.riskScore,
    riskLevel: loc.riskLevel,
    detectedViolations: loc.violationsDetected,
    findings: findings || loc.findings,
    vegetationLoss: loc.vegetationLoss,
    disturbedArea: loc.disturbedArea,
    recommendedActions: recommendedActions && recommendedActions.length > 0 ? recommendedActions : [
      "Deploy field ranger inspect unit.",
      "Track temporal multispectral signatures over next 30 days."
    ],
    officerName: officerName,
    timestamp: new Date().toISOString(),
    satelliteSnapshot: `/assets/satellite_${Math.floor(Math.random() * 3) + 1}.png`
  };

  reports.unshift(newReport);
  
  // Resolve matching alert automatically as an inspection report covers the case audit!
  const matchedAlert = alerts.find((a) => a.locationId === loc.id && a.status !== CaseStatus.RESOLVED);
  if (matchedAlert) {
    matchedAlert.status = CaseStatus.RESOLVED;
  }
  loc.status = CaseStatus.RESOLVED;

  res.status(201).json(newReport);
});


// FRONTEND ASSETS AND SINGLE PAGE APPLICATION ROUTING SETUP

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[GeoWatch AI Host Node] Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
