<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#111827">
  <title>A-N-S Control Center</title>
  <link rel="manifest" href="/manifest.json">
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="wrapper">
    <div id="stats" class="grid-stats"></div>

    <div class="main-grid section-space">
      <div>
        <div class="card">
          <div class="top-bar">
            <div>
              <div class="kicker">A-N-S Handyman Service</div>
              <h1 class="title-xl">Phone Control Center</h1>
              <p class="muted small">Auto-texts turn on instantly. Invoices stay manual until you approve them. Built around your pricing: $175 gutter cleaning, $75 or $150 service calls, and flooring by material type.</p>
            </div>
          </div>

          <div class="section-space">
            <div class="form-grid">
              <div>
                <label class="tiny">Name</label>
                <input id="name" class="input" placeholder="Customer name">
              </div>
              <div>
                <label class="tiny">Phone</label>
                <input id="phone" class="input" placeholder="Phone number">
              </div>
              <div>
                <label class="tiny">City</label>
                <input id="city" class="input" placeholder="Greenville, TX">
              </div>
              <div>
                <label class="tiny">Urgency</label>
                <select id="urgency" class="select">
                  <option>Today</option>
                  <option>Tomorrow</option>
                  <option>This Week</option>
                  <option>Flexible</option>
                </select>
              </div>
              <div>
                <label class="tiny">Service</label>
                <select id="service" class="select">
                  <option>Gutter Cleaning</option>
                  <option>Service Call</option>
                  <option>Flooring</option>
                </select>
              </div>
              <div>
                <label class="tiny">Floor Type</label>
                <select id="floorType" class="select">
                  <option value="vinyl-plank">Luxury Vinyl Plank</option>
                  <option value="laminate">Laminate</option>
                  <option value="tile">Tile</option>
                  <option value="hardwood">Hardwood</option>
                  <option value="carpet">Carpet</option>
                </select>
              </div>
            </div>
            <div class="section-space">
              <label class="tiny">Details</label>
              <textarea id="details" class="textarea" placeholder="Example: single-story home, attic access, 100 sqft room, water heater relight, etc."></textarea>
            </div>
            <div class="section-space">
              <button id="createLead" class="btn">Create Lead + Fire Auto-Text</button>
            </div>
          </div>
        </div>

        <div class="card section-space">
          <div class="row-between">
            <h2 class="title-lg">Incoming Leads</h2>
            <div class="search-row">
              <input id="search" class="input" placeholder="Search leads">
            </div>
          </div>
          <div id="leadList" class="lead-list section-space"></div>
        </div>

        <div class="card section-space">
          <h2 class="title-lg">Jobs Board</h2>
          <div id="jobList" class="job-list section-space"></div>
        </div>
      </div>

      <div>
        <div class="card">
          <h2 class="title-lg">Lead Control</h2>
          <div id="leadControl" class="section-space"></div>
        </div>

        <div class="card section-space">
          <h2 class="title-lg">Fast Reply Bank</h2>
          <div id="replyBank" class="reply-bank section-space"></div>
        </div>

        <div class="card section-space">
          <h2 class="title-lg">Activity Feed</h2>
          <div id="activityFeed" class="activity-feed section-space"></div>
        </div>
      </div>
    </div>
  </div>
  <script src="/app.js"></script>
</body>
</html>
