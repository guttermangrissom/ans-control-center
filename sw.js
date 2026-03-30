
let store = { leads: [], jobs: [] };
let selectedLeadId = null;

const quickTexts = [
  "Hey, this is Aron with A-N-S Handyman. I got your request and can get you taken care of fast.",
  "Send me a couple pictures and I can tighten up the quote for you.",
  "I can send the invoice as soon as I review your job details.",
  "We are working in your area and may be able to fit you in today."
];

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value || 0);
}

function statusClass(status) {
  if (["Deposit Paid", "Scheduled", "Closed"].includes(status)) return "green";
  if (["Invoice Ready", "Invoice Sent", "Awaiting Review"].includes(status)) return "amber";
  return "blue";
}

async function fetchStore() {
  const res = await fetch("/api/store");
  store = await res.json();
  if (!selectedLeadId && store.leads.length) selectedLeadId = store.leads[0].id;
  render();
}

function getSelectedLead() {
  return store.leads.find(item => item.id === selectedLeadId) || null;
}

function filteredLeads() {
  const q = document.getElementById("search").value.trim().toLowerCase();
  if (!q) return store.leads;
  return store.leads.filter(lead =>
    [lead.name, lead.phone, lead.city, lead.service, lead.status, lead.details]
      .join(" ")
      .toLowerCase()
      .includes(q)
  );
}

function renderStats() {
  const stats = document.getElementById("stats");
  const openValue = store.leads
    .filter(lead => ["New Lead", "Auto-Text Sent", "Awaiting Review", "Invoice Ready"].includes(lead.status))
    .reduce((sum, lead) => sum + Number(lead.estimateValue || 0), 0);

  const deposits = store.leads
    .filter(lead => ["Deposit Paid", "Scheduled", "Closed"].includes(lead.status))
    .reduce((sum, lead) => sum + Number(lead.estimateValue || 0), 0);

  const cards = [
    ["📋", "New Leads", String(store.leads.filter(lead => ["New Lead", "Auto-Text Sent", "Awaiting Review"].includes(lead.status)).length), "Texts fire automatically"],
    ["🧾", "Manual Invoices Ready", String(store.leads.filter(lead => lead.status === "Invoice Ready").length), "Waiting on your approval"],
    ["💵", "Open Quote Value", currency(openValue), "Pipeline in motion"],
    ["✅", "Deposits Collected", currency(deposits), "Money already locked in"]
  ];

  stats.innerHTML = cards.map(card => `
    <div class="card">
      <div class="stat-top">
        <div>
          <div class="small muted">${card[1]}</div>
          <div class="title-lg" style="margin-top:8px;">${card[2]}</div>
          <div class="small muted" style="margin-top:8px;">${card[3]}</div>
        </div>
        <div class="icon-box">${card[0]}</div>
      </div>
    </div>
  `).join("");
}

function renderLeadList() {
  const target = document.getElementById("leadList");
  const leads = filteredLeads();

  target.innerHTML = leads.map(lead => `
    <div class="lead-item ${lead.id === selectedLeadId ? "active" : ""}" data-lead-id="${lead.id}">
      <div class="lead-row">
        <div>
          <div class="lead-meta">
            <div style="font-weight:800;font-size:18px;">${lead.name}</div>
            <span class="badge ${statusClass(lead.status)}">${lead.status}</span>
          </div>
          <div class="small muted" style="margin-top:6px;">${lead.service} • ${lead.city}</div>
          <div class="small muted">${lead.phone}</div>
        </div>
        <div class="small" style="min-width:180px;">
          <div><strong>Estimate:</strong> ${lead.estimateLabel}</div>
          <div><strong>Need:</strong> ${lead.urgency}</div>
          <div><strong>Time:</strong> ${lead.createdAt}</div>
        </div>
      </div>
    </div>
  `).join("");

  target.querySelectorAll("[data-lead-id]").forEach(node => {
    node.addEventListener("click", () => {
      selectedLeadId = Number(node.getAttribute("data-lead-id"));
      render();
    });
  });
}

function renderJobs() {
  const target = document.getElementById("jobList");
  if (!store.jobs.length) {
    target.innerHTML = `<div class="notice">No jobs scheduled yet.</div>`;
    return;
  }

  target.innerHTML = store.jobs.map(job => `
    <div class="job-item">
      <div class="lead-row">
        <div>
          <div style="font-weight:800;">${job.title}</div>
          <div class="small muted" style="margin-top:6px;">${job.location} • ${job.time}</div>
        </div>
        <div class="small">
          <span class="badge blue">${job.stage}</span>
          <div style="margin-top:8px;font-weight:800;text-align:right;">${currency(job.amount)}</div>
        </div>
      </div>
    </div>
  `).join("");
}

function renderLeadControl() {
  const lead = getSelectedLead();
  const target = document.getElementById("leadControl");

  if (!lead) {
    target.innerHTML = `<div class="notice">Pick a lead to control it.</div>`;
    return;
  }

  target.innerHTML = `
    <div>
      <div class="lead-meta">
        <div style="font-size:28px;font-weight:800;">${lead.name}</div>
        <span class="badge ${statusClass(lead.status)}">${lead.status}</span>
      </div>
      <div class="small muted" style="margin-top:6px;">${lead.service} • ${lead.city}</div>
      <div class="small muted">${lead.phone}</div>
    </div>

    <div class="form-grid section-space">
      <div class="reply-item">
        <div class="small muted">Estimate</div>
        <div style="margin-top:8px;font-size:20px;font-weight:800;">${lead.estimateLabel}</div>
      </div>
      <div class="reply-item">
        <div class="small muted">Urgency</div>
        <div style="margin-top:8px;font-size:20px;font-weight:800;">${lead.urgency}</div>
      </div>
    </div>

    <div class="reply-item section-space">
      <div class="small" style="font-weight:700;">Job Details</div>
      <div class="small muted" style="margin-top:10px;line-height:1.6;">${lead.details}</div>
    </div>

    <div class="actions-grid section-space">
      <a class="btn" href="tel:${lead.phone}">Call</a>
      <a class="btn secondary" href="sms:${lead.phone}">Open Text</a>
      <button class="btn secondary" data-action="sendAutoText">Send Auto Text Again</button>
      <button class="btn secondary" data-action="sendFollowUp">Send Follow-up Text</button>
      <button class="btn secondary" data-action="approveInvoice">Approve Invoice for Manual Send</button>
      <button class="btn" data-action="sendInvoice" ${lead.invoiceApproved ? "" : "disabled"}>Manually Send Invoice</button>
      <button class="btn secondary" data-action="markDepositPaid">Mark Deposit Paid</button>
      <button class="btn secondary" data-action="schedule">Move to Scheduled</button>
      <button class="btn outline" data-action="close">Close Job</button>
    </div>
  `;

  target.querySelectorAll("[data-action]").forEach(btn => {
    btn.addEventListener("click", async () => {
      await performAction(lead.id, btn.getAttribute("data-action"));
    });
  });
}

function renderReplyBank() {
  const target = document.getElementById("replyBank");
  const lead = getSelectedLead();

  target.innerHTML = quickTexts.map(text => `
    <div class="reply-item" data-reply="${encodeURIComponent(text)}">
      <div class="small">"${text}"</div>
      <div class="tiny muted" style="margin-top:10px;">Tap to add to selected lead</div>
    </div>
  `).join("");

  target.querySelectorAll("[data-reply]").forEach(node => {
    node.addEventListener("click", async () => {
      if (!lead) return;
      const text = decodeURIComponent(node.getAttribute("data-reply"));
      await updateLead(lead.id, {
        textHistory: [text, ...lead.textHistory]
      });
    });
  });
}

function renderActivity() {
  const target = document.getElementById("activityFeed");
  const lead = getSelectedLead();

  if (!lead || !lead.textHistory?.length) {
    target.innerHTML = `<div class="notice">No activity yet.</div>`;
    return;
  }

  target.innerHTML = lead.textHistory.map(entry => `
    <div class="activity-item">
      <div class="kicker">Latest action</div>
      <div class="small" style="margin-top:10px;line-height:1.6;">${entry}</div>
    </div>
  `).join("");
}

function render() {
  renderStats();
  renderLeadList();
  renderJobs();
  renderLeadControl();
  renderReplyBank();
  renderActivity();
}

async function createLead() {
  const payload = {
    name: document.getElementById("name").value,
    phone: document.getElementById("phone").value,
    city: document.getElementById("city").value,
    urgency: document.getElementById("urgency").value,
    service: document.getElementById("service").value,
    floorType: document.getElementById("floorType").value,
    details: document.getElementById("details").value
  };

  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const lead = await res.json();
  selectedLeadId = lead.id;
  document.getElementById("name").value = "";
  document.getElementById("phone").value = "";
  document.getElementById("city").value = "";
  document.getElementById("details").value = "";
  document.getElementById("urgency").value = "Today";
  document.getElementById("service").value = "Gutter Cleaning";
  document.getElementById("floorType").value = "vinyl-plank";
  await fetchStore();
}

async function updateLead(id, patch) {
  await fetch(`/api/leads/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch)
  });
  await fetchStore();
}

async function performAction(id, action) {
  await fetch(`/api/leads/${id}/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action })
  });
  await fetchStore();
}

document.getElementById("createLead").addEventListener("click", createLead);
document.getElementById("search").addEventListener("input", render);

fetchStore();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
