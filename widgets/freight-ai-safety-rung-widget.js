/**
 * EXSPEEDITE Voice OS & AI Control Center — Safety Rung & Risk Tier Policy Simulator Widget
 * Zero external dependencies, Shadow DOM isolated dark-glassmorphism HUD.
 * Usage:
 *   <div data-exspeedite-widget="ai-safety-rung"></div>
 *   <script src="https://exspeedite.com/widgets/freight-ai-safety-rung-widget.js" defer></script>
 */
(function () {
  "use strict";

  var ROLES = [
    { id: "dispatcher", label: "Office Dispatcher", portal: "Office Staff Portal", scope: "Active Office + Assigned Offices (2-Level RBAC)" },
    { id: "gm_controller", label: "GM / Controller", portal: "Office Executive / Accounting Portal", scope: "Assigned Offices + Financial Approval ACLs" },
    { id: "driver", label: "Company Driver (In-Cab)", portal: "Driver Portal (Own Record Only)", scope: "Strictly locked to driver's own linked record — zero rates, billing, or other drivers" },
    { id: "mechanic", label: "Shop Mechanic", portal: "Mechanic Portal (Shop Only)", scope: "Strictly locked to shop TimeClock, DVIR defects & 90-day inspections — zero dispatch/billing" }
  ];

  var WORKFLOWS = [
    {
      id: "query_hos_queue",
      label: "Query unassigned loads, live HOS clocks & lane history",
      tier: 0,
      roles: ["dispatcher", "gm_controller"],
      summary: "Read-only vetted getter executed inside Code Mode MCP Sandbox (zero raw SQL)."
    },
    {
      id: "filter_dispatch_grid",
      label: "Filter & sort live DataTables dispatch board (WebMCP)",
      tier: 0,
      roles: ["dispatcher", "gm_controller"],
      summary: "Browser-native navigator.modelContext grid filter inheriting session RBAC & CSRF."
    },
    {
      id: "driver_next_pickup",
      label: "Ask next pickup/PO or check own scale ticket & POD upload",
      tier: 0,
      roles: ["driver", "dispatcher", "gm_controller"],
      summary: "Driver-scoped read query; zero access to customer rates, billing, or other drivers."
    },
    {
      id: "mechanic_dvir_read",
      label: "Hands-free TimeClock work-order punch or read open DVIR defects",
      tier: 0,
      roles: ["mechanic", "gm_controller"],
      summary: "Shop-scoped workflow strictly isolated from brokerage, dispatch & financial tables."
    },
    {
      id: "draft_quote_detention",
      label: "Draft shipper spot quote reply or 1-Click Detention Proof Packet",
      tier: 1,
      roles: ["dispatcher", "gm_controller"],
      summary: "Auto-staged visibly in review modal with Office SOP memory check; zero silent auto-send."
    },
    {
      id: "prefill_osd_form",
      label: "Pre-fill 1-Click OS&D Report from POD Vision QA",
      tier: 1,
      roles: ["dispatcher", "gm_controller"],
      summary: "Visibly populates TMS form fields for human inspection; never silent auto-submit."
    },
    {
      id: "assign_driver_appt",
      label: "Assign driver/tractor, update stop appointment or log check call",
      tier: 2,
      roles: ["dispatcher", "gm_controller"],
      summary: "Operational write presenting Before/After CommitConfirmCard with instant 1-Click Undo."
    },
    {
      id: "report_eta_dvir",
      label: "Report driver arrival/detention ETA or log shop DVIR defect",
      tier: 2,
      roles: ["driver", "mechanic", "dispatcher", "gm_controller"],
      summary: "Role-scoped operational update requiring explicit CommitConfirmCard confirmation + 1-Click Undo."
    },
    {
      id: "post_qbo_sage_billing",
      label: "Approve billing batch or post to QuickBooks Online / Sage Intacct",
      tier: 3,
      roles: ["gm_controller"],
      summary: "Tier 3 financial action: Hard Human Click Gate required. Zero voice-only accounting posts."
    },
    {
      id: "payroll_external_email",
      label: "Finalize driver payroll, send external email or edit user RBAC",
      tier: 3,
      roles: ["gm_controller", "dispatcher"],
      summary: "Tier 3 external/admin action: Hard Human Click Gate required. Zero silent external emails."
    }
  ];

  var RUNGS = [
    { id: 0, label: "Rung 0 — Watch & Score Only" },
    { id: 1, label: "Rung 1 — Draft & Stage (Recommended)" },
    { id: 2, label: "Rung 2 — Routine Comms & Confirmed Ops" },
    { id: 3, label: "Rung 3 — Audited Safe Write-Back" }
  ];

  function buildStyles() {
    return [
      ":host { display: block; width: 100%; max-width: 680px; font-family: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f8fafc; }",
      "* { box-sizing: border-box; }",
      ".card { background: linear-gradient(180deg, #0b1326 0%, #060b16 100%); border: 1px solid rgba(52, 211, 153, 0.35); border-radius: 14px; padding: 20px; box-shadow: 0 18px 42px rgba(0, 0, 0, 0.42); }",
      ".head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #1e293b; margin-bottom: 14px; }",
      ".kicker { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #38bdf8; }",
      ".title { font-size: 17px; font-weight: 800; color: #f8fafc; margin: 2px 0 0; }",
      ".pill { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: rgba(56, 189, 248, 0.14); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.42); }",
      ".locks { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px; }",
      "@media (max-width: 560px) { .locks, .grid-2 { grid-template-columns: 1fr; } }",
      ".lock-box { display: flex; align-items: center; gap: 8px; background: rgba(15, 23, 42, 0.85); border: 1px solid #1e293b; border-radius: 9px; padding: 8px 10px; cursor: pointer; font-size: 12px; font-weight: 700; color: #e2e8f0; }",
      ".lock-box.on { border-color: rgba(52, 211, 153, 0.5); background: rgba(16, 185, 129, 0.10); }",
      ".lock-box.off { border-color: rgba(248, 113, 113, 0.55); background: rgba(248, 113, 113, 0.10); color: #fecaca; }",
      ".lock-box input { accent-color: #10b981; width: 15px; height: 15px; cursor: pointer; }",
      ".grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-bottom: 10px; }",
      "label.fld { display: block; font-size: 11.5px; font-weight: 600; color: #94a3b8; margin-bottom: 4px; }",
      "select { width: 100%; background: #020617; color: #f8fafc; border: 1px solid #334155; border-radius: 8px; padding: 8px 10px; font-size: 12.5px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; outline: none; }",
      "select:focus { border-color: #34d399; }",
      ".verdict { margin-top: 14px; border-radius: 12px; padding: 14px; border: 1px solid #334155; background: #030712; }",
      ".verdict.tier0 { border-color: rgba(56, 189, 248, 0.55); background: rgba(56, 189, 248, 0.08); }",
      ".verdict.tier1 { border-color: rgba(52, 211, 153, 0.55); background: rgba(16, 185, 129, 0.08); }",
      ".verdict.tier2 { border-color: rgba(245, 158, 11, 0.58); background: rgba(245, 158, 11, 0.09); }",
      ".verdict.tier3 { border-color: rgba(248, 113, 113, 0.65); background: rgba(248, 113, 113, 0.10); }",
      ".verdict.blocked { border-color: rgba(248, 113, 113, 0.78); background: rgba(127, 29, 29, 0.24); }",
      ".v-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }",
      ".v-badge { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 6px; background: #020617; border: 1px solid currentColor; }",
      ".v-title { font-size: 15px; font-weight: 800; color: #f8fafc; margin: 0 0 6px; }",
      ".v-desc { font-size: 12.5px; color: #cbd5e1; line-height: 1.5; margin: 0 0 10px; }",
      ".meta-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }",
      "@media (max-width: 560px) { .meta-row { grid-template-columns: 1fr; } }",
      ".meta-cell { background: rgba(2, 6, 23, 0.86); border: 1px solid #1e293b; border-radius: 8px; padding: 8px 10px; font-size: 11.5px; }",
      ".meta-k { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }",
      ".meta-v { font-weight: 700; color: #f8fafc; margin-top: 2px; }",
      ".mcp-box { margin-top: 12px; background: #02050d; border: 1px solid #1e304d; border-radius: 10px; padding: 10px 12px; }",
      ".mcp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }",
      ".mcp-lbl { font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; color: #38bdf8; }",
      ".mcp-copy { background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.45); color: #7dd3fc; border-radius: 6px; padding: 3px 9px; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 10.5px; font-weight: 700; cursor: pointer; }",
      ".mcp-pre { margin: 0; font-family: 'IBM Plex Mono', ui-monospace, Consolas, monospace; font-size: 11px; color: #cbd5e1; white-space: pre-wrap; word-break: break-word; line-height: 1.45; }",
      ".foot { margin-top: 12px; padding-top: 10px; border-top: 1px solid #1e293b; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8; }",
      ".foot a { color: #34d399; text-decoration: none; font-weight: 700; }",
      ".foot a:hover { text-decoration: underline; }"
    ].join("\n");
  }

  function mountWidget(host) {
    if (!host || host.getAttribute("data-exp-mounted") === "1") return;
    host.setAttribute("data-exp-mounted", "1");

    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

    var roleOpts = ROLES.map(function (r) {
      return '<option value="' + r.id + '">' + r.label + "</option>";
    }).join("");

    var rungOpts = RUNGS.map(function (r) {
      return '<option value="' + r.id + '"' + (r.id === 1 ? " selected" : "") + ">" + r.label + "</option>";
    }).join("");

    var wfOpts = WORKFLOWS.map(function (w, idx) {
      return '<option value="' + w.id + '"' + (idx === 6 ? " selected" : "") + ">[Tier " + w.tier + "] " + w.label + "</option>";
    }).join("");

    root.innerHTML =
      "<style>" + buildStyles() + "</style>" +
      '<div class="card" role="region" aria-label="EXSPEEDITE AI Safety Rung and Risk Tier Policy Simulator">' +
      '  <div class="head">' +
      '    <div>' +
      '      <div class="kicker">EXSPEEDITE AI 2026 &middot; Deterministic Policy Gate</div>' +
      '      <div class="title">Voice OS 3-Lock &amp; Risk Tiers 0&ndash;3 Simulator</div>' +
      '    </div>' +
      '    <span class="pill">Server-Side RBAC</span>' +
      '  </div>' +
      '  <div class="locks">' +
      '    <label class="lock-box on" id="lbl-l1"><input id="lk-global" type="checkbox" checked> Lock 1: Global</label>' +
      '    <label class="lock-box on" id="lbl-l2"><input id="lk-office" type="checkbox" checked> Lock 2: Office Opt-In</label>' +
      '    <label class="lock-box on" id="lbl-l3"><input id="lk-user" type="checkbox" checked> Lock 3: User Voice</label>' +
      '  </div>' +
      '  <div class="grid-2">' +
      '    <div><label class="fld" for="sel-role">User Role &amp; Portal</label><select id="sel-role">' + roleOpts + "</select></div>" +
      '    <div><label class="fld" for="sel-rung">Office Safety Rung Ceiling</label><select id="sel-rung">' + rungOpts + "</select></div>" +
      '  </div>' +
      '  <div>' +
      '    <label class="fld" for="sel-wf">Requested TMS Action / Voice Workflow</label>' +
      '    <select id="sel-wf">' + wfOpts + "</select>" +
      '  </div>' +
      '  <div id="verdict-box" class="verdict tier2">' +
      '    <div class="v-top">' +
      '      <span id="v-tier" class="v-badge">RISK TIER 2</span>' +
      '      <span id="v-gate" class="v-badge">COMMIT CONFIRM + 1-CLICK UNDO</span>' +
      '    </div>' +
      '    <div id="v-title" class="v-title"></div>' +
      '    <p id="v-desc" class="v-desc"></p>' +
      '    <div class="meta-row">' +
      '      <div class="meta-cell"><div class="meta-k">Portal Isolation Check</div><div class="meta-v" id="v-portal"></div></div>' +
      '      <div class="meta-cell"><div class="meta-k">3-Lock &amp; Rung Status</div><div class="meta-v" id="v-locks"></div></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="mcp-box">' +
      '    <div class="mcp-head">' +
      '      <span class="mcp-lbl">LIVE /mcp CALL &middot; evaluate_tms_voice_tier_policy</span>' +
      '      <button type="button" class="mcp-copy" id="btn-copy-mcp">Copy Tool JSON</button>' +
      '    </div>' +
      '    <pre class="mcp-pre" id="mcp-json"></pre>' +
      '  </div>' +
      '  <div class="foot">' +
      '    <span>Zero raw SQL writes &middot; OFF by default per office</span>' +
      '    <span>Powered by <a href="https://exspeedite.com/exspeedite-ai-suite-2026" target="_blank" rel="noopener">EXSPEEDITE Voice OS &amp; AI Control Center</a></span>' +
      '  </div>' +
      "</div>";

    var $ = function (id) { return root.getElementById(id); };
    var lk1 = $("lk-global");
    var lk2 = $("lk-office");
    var lk3 = $("lk-user");
    var selRole = $("sel-role");
    var selRung = $("sel-rung");
    var selWf = $("sel-wf");
    var copyBtn = $("btn-copy-mcp");

    function findRole(id) {
      for (var i = 0; i < ROLES.length; i++) if (ROLES[i].id === id) return ROLES[i];
      return ROLES[0];
    }

    function findWf(id) {
      for (var i = 0; i < WORKFLOWS.length; i++) if (WORKFLOWS[i].id === id) return WORKFLOWS[i];
      return WORKFLOWS[0];
    }

    function update() {
      var gOn = lk1.checked;
      var oOn = lk2.checked;
      var uOn = lk3.checked;
      $("lbl-l1").className = "lock-box " + (gOn ? "on" : "off");
      $("lbl-l2").className = "lock-box " + (oOn ? "on" : "off");
      $("lbl-l3").className = "lock-box " + (uOn ? "on" : "off");

      var role = findRole(selRole.value);
      var rung = parseInt(selRung.value, 10) || 0;
      var wf = findWf(selWf.value);
      var allLocks = gOn && oOn && uOn;
      var roleAllowed = wf.roles.indexOf(role.id) !== -1;

      var vBox = $("verdict-box");
      var vTier = $("v-tier");
      var vGate = $("v-gate");
      var vTitle = $("v-title");
      var vDesc = $("v-desc");
      var vPortal = $("v-portal");
      var vLocks = $("v-locks");

      vTier.textContent = "RISK TIER " + wf.tier;

      if (!allLocks) {
        vBox.className = "verdict blocked";
        vTier.style.color = "#f87171";
        vGate.style.color = "#f87171";
        vGate.textContent = "HTTP 403 \u00b7 ZERO VOICE UI BYTES";
        vTitle.textContent = "Blocked: 3-Lock Opt-In Requirement Not Met";
        vDesc.textContent = "EXSPEEDITE Voice OS emits zero voice UI bytes and rejects requests with HTTP 403 unless Global Toggle, Per-Office Opt-In, and Per-User Voice Access are ALL enabled.";
        vPortal.textContent = role.portal + " (Voice Disabled)";
        vLocks.textContent = "LOCKED OUT (1+ locks OFF)";
      } else if (!roleAllowed) {
        vBox.className = "verdict blocked";
        vTier.style.color = "#f87171";
        vGate.style.color = "#f87171";
        vGate.textContent = "SERVER-SIDE RBAC DENIED";
        vTitle.textContent = "Blocked: Independent Portal & Role Isolation Boundary";
        vDesc.textContent = role.label + " is strictly restricted to " + role.scope + ". This action cannot be executed or viewed from this portal.";
        vPortal.textContent = "DENIED \u2014 " + role.portal;
        vLocks.textContent = "3 Locks ON \u00b7 Rung " + rung;
      } else if (wf.tier === 3) {
        vBox.className = "verdict tier3";
        vTier.style.color = "#f87171";
        vGate.style.color = "#f87171";
        vGate.textContent = "HARD HUMAN CLICK GATE";
        vTitle.textContent = "Hard Human Click Gate \u2014 Zero Voice-Only Execution";
        vDesc.textContent = wf.summary + " Even with all 3 locks ON and Office Rung " + rung + ", billing sync, payroll finalization, external emails, and admin changes always require a physical human click.";
        vPortal.textContent = "PASS \u2014 " + role.portal;
        vLocks.textContent = "3 Locks ON \u00b7 Tier 3 Click Lock";
      } else if (wf.tier > rung) {
        vBox.className = "verdict tier1";
        vTier.style.color = "#fbbf24";
        vGate.style.color = "#34d399";
        vGate.textContent = "HELD BY OFFICE RUNG " + rung + " CEILING";
        vTitle.textContent = "Downgraded / Held by Per-Office Safety Rung " + rung;
        vDesc.textContent = "This Tier " + wf.tier + " action exceeds the branch's configured Rung " + rung + " authority ceiling. EXSPEEDITE keeps the action staged or read-only until an office admin raises the branch rung or completes it manually.";
        vPortal.textContent = "PASS \u2014 " + role.portal;
        vLocks.textContent = "3 Locks ON \u00b7 Capped at Rung " + rung;
      } else if (wf.tier === 2) {
        vBox.className = "verdict tier2";
        vTier.style.color = "#fbbf24";
        vGate.style.color = "#fbbf24";
        vGate.textContent = "CommitConfirmCard + 1-CLICK UNDO";
        vTitle.textContent = "Before/After CommitConfirmCard Required";
        vDesc.textContent = wf.summary + " User reviews exact before/after field diff and confirms explicitly, with instant 1-Click Undo rollback and full audit logging.";
        vPortal.textContent = "PASS \u2014 " + role.portal;
        vLocks.textContent = "3 Locks ON \u00b7 Rung " + rung + " Permits Tier 2";
      } else if (wf.tier === 1) {
        vBox.className = "verdict tier1";
        vTier.style.color = "#34d399";
        vGate.style.color = "#34d399";
        vGate.textContent = "STAGE FOR VISIBLE HUMAN REVIEW";
        vTitle.textContent = "Auto-Staged Draft / Visible Pre-Fill (No Auto-Send)";
        vDesc.textContent = wf.summary;
        vPortal.textContent = "PASS \u2014 " + role.portal;
        vLocks.textContent = "3 Locks ON \u00b7 Rung " + rung + " Permits Tier 1";
      } else {
        vBox.className = "verdict tier0";
        vTier.style.color = "#38bdf8";
        vGate.style.color = "#38bdf8";
        vGate.textContent = "INSTANT READ-ONLY EXECUTION";
        vTitle.textContent = "Instant Execution via Vetted Read-Only Sandbox";
        vDesc.textContent = wf.summary;
        vPortal.textContent = "PASS \u2014 " + role.portal;
        vLocks.textContent = "3 Locks ON \u00b7 Rung " + rung + " Permits Tier 0";
      }

      var mcpPayload = {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: {
          name: "evaluate_tms_voice_tier_policy",
          arguments: {
            global_voice_enabled: gOn,
            office_opt_in: oOn,
            user_voice_access: uOn,
            user_role: role.id,
            office_safety_rung: rung,
            workflow_action: wf.id
          }
        }
      };
      $("mcp-json").textContent = JSON.stringify(mcpPayload, null, 2);
    }

    [lk1, lk2, lk3, selRole, selRung, selWf].forEach(function (el) {
      el.addEventListener("change", update);
    });

    copyBtn.addEventListener("click", function () {
      var txt = $("mcp-json").textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () {
          copyBtn.textContent = "Copied JSON!";
          setTimeout(function () { copyBtn.textContent = "Copy Tool JSON"; }, 1800);
        });
      }
    });

    update();
  }

  function initAll() {
    var nodes = document.querySelectorAll('[data-exspeedite-widget="ai-safety-rung"], #exspeedite-ai-safety-rung-widget');
    for (var i = 0; i < nodes.length; i++) {
      mountWidget(nodes[i]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
