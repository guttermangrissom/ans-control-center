const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "store.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readStore() {
  if (!fs.existsSync(DATA_FILE)) {
    return { leads: [], jobs: [] };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function writeStore(store) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
}

function currency(value) {
  return `$${Math.round(value).toLocaleString()}`;
}

const floorPricing = {
  "vinyl-plank": 6.5,
  "laminate": 5.5,
  "tile": 9.5,
  "hardwood": 12,
  "carpet": 4.5
};

function estimateLead(service, floorType, details = "") {
  const lower = details.toLowerCase();

  if (service === "Gutter Cleaning") {
    const twoStory = lower.includes("two story") || lower.includes("2 story") || lower.includes("second story");
    return twoStory
      ? { value: 275, label: "$275 estimated" }
      : { value: 175, label: "$175 estimated" };
  }

  if (service === "Service Call") {
    const heavier =
      lower.includes("attic") ||
      lower.includes("electrical") ||
      lower.includes("multiple") ||
      lower.includes("water heater") ||
      lower.includes("diagnostic");
    return heavier
      ? { value: 150, label: "$150 minimum" }
      : { value: 75, label: "$75 minimum" };
  }

  if (service === "Flooring") {
    const sqftMatch = lower.match(/(\d{2,4})\s*(sq\s*ft|sqft|sf|foot|feet)/i);
    const sqft = sqftMatch ? Number(sqftMatch[1]) : 100;
    const rate = floorPricing[floorType] || 0;
    const total = Math.round(sqft * rate);
    const names = {
      "vinyl-plank": "Luxury Vinyl Plank",
      laminate: "Laminate",
      tile: "Tile",
      hardwood: "Hardwood",
      carpet: "Carpet"
    };
    return {
      value: total,
      label: `${names[floorType] || "Flooring"} • ${sqft} sq ft • ${currency(total)}`
    };
  }

  return { value: 0, label: "Needs review" };
}

function buildAutoText(lead) {
  if (lead.service === "Gutter Cleaning") {
    return `Hey ${lead.name}, this is Aron with A-N-S Handyman. Basic single-story gutter cleaning starts at $175. I got your request for ${lead.city} and can get you scheduled fast.`;
  }

  if (lead.service === "Service Call") {
    return `Hey ${lead.name}, this is Aron with A-N-S Handyman. Service calls are usually a $75 or $150 minimum depending on the job. Send me a couple pictures and I will tighten up the quote.`;
  }

  if (lead.service === "Flooring") {
    return `Hey ${lead.name}, this is Aron with A-N-S Handyman. Flooring pricing depends on the flooring type and size. I saw your request for ${lead.floorType || "flooring"}. Send room size or photos and I will review it before invoice.`;
  }

  return `Hey ${lead.name}, this is Aron with A-N-S Handyman. I got your request and can take a look. Send a couple pictures and I will review it fast.`;
}

app.get("/api/store", (req, res) => {
  res.json(readStore());
});

app.post("/api/leads", (req, res) => {
  const store = readStore();
  const body = req.body || {};
  const estimate = estimateLead(body.service, body.floorType, body.details || "");
  const lead = {
    id: Date.now(),
    name: body.name || "New Customer",
    phone: body.phone || "No phone",
    city: body.city || "Texas",
    service: body.service || "Service Call",
    floorType: body.service === "Flooring" ? body.floorType : "",
    details: body.details || "No details yet.",
    urgency: body.urgency || "Today",
    estimateLabel: estimate.label,
    estimateValue: estimate.value,
    status: "Auto-Text Sent",
    invoiceApproved: false,
    textHistory: [],
    createdAt: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
  };

  lead.textHistory.unshift(buildAutoText(lead));
  store.leads.unshift(lead);
  writeStore(store);
  res.json(lead);
});

app.patch("/api/leads/:id", (req, res) => {
  const store = readStore();
  const id = Number(req.params.id);
  const index = store.leads.findIndex((lead) => lead.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Lead not found" });
  }

  store.leads[index] = { ...store.leads[index], ...req.body };
  writeStore(store);
  res.json(store.leads[index]);
});

app.post("/api/leads/:id/action", (req, res) => {
  const store = readStore();
  const id = Number(req.params.id);
  const lead = store.leads.find((item) => item.id === id);

  if (!lead) {
    return res.status(404).json({ error: "Lead not found" });
  }

  const action = req.body.action;

  if (action === "sendAutoText") {
    lead.textHistory.unshift(buildAutoText(lead));
  }

  if (action === "sendFollowUp") {
    lead.textHistory.unshift("Manual follow-up sent: Send me a couple pictures and I can tighten up the quote for you.");
  }

  if (action === "approveInvoice") {
    lead.invoiceApproved = true;
    lead.status = "Invoice Ready";
    lead.textHistory.unshift("Invoice approved for manual send.");
  }

  if (action === "sendInvoice") {
    lead.status = "Invoice Sent";
    lead.textHistory.unshift(`Manual invoice sent for ${lead.estimateLabel}.`);
  }

  if (action === "markDepositPaid") {
    lead.status = "Deposit Paid";
    lead.textHistory.unshift("Customer deposit marked as paid.");
  }

  if (action === "schedule") {
    lead.status = "Scheduled";
    lead.textHistory.unshift("Lead moved to scheduled.");
    store.jobs.unshift({
      id: Date.now(),
      title: `${lead.service} - ${lead.name}`,
      location: lead.city,
      time: lead.urgency,
      amount: lead.estimateValue,
      stage: "Scheduled"
    });
  }

  if (action === "close") {
    lead.status = "Closed";
    lead.textHistory.unshift("Job closed and ready for final collection.");
  }

  writeStore(store);
  res.json({ lead, jobs: store.jobs });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`A-N-S Control Center running on port ${PORT}`);
});
