// v0.2
// talks to the google script: sign-in and spreadsheet sync

var syncRunning = false;
var syncRequested = false;
var syncTimer = null;
var BATCH_SIZE = 50;

function callScript(action, extra) {
  if (typeof SCRIPT_URL === "undefined" || !SCRIPT_URL || SCRIPT_URL.indexOf("PASTE-HERE") === 0) {
    return Promise.reject(new Error("missing script url"));
  }
  var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  var limit = setTimeout(function () { if (controller) controller.abort(); }, 45000);
  return fetch(SCRIPT_URL, {
    method: "POST",
    redirect: "follow",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(Object.assign({ action: action }, extra || {})),
    signal: controller ? controller.signal : undefined
  }).then(function (response) {
    clearTimeout(limit);
    if (!response.ok) throw new Error("script refused");
    return response.json();
  }).catch(function (error) {
    clearTimeout(limit);
    throw error;
  });
}

// ---- merge rules (same as the script) ----
function mergeTrip(local, t) {
  if (!local) return { action: "new", record: t };
  if (local.creationMark !== t.creationMark) return { action: "conflict" };
  var main = t.updatedAt > local.updatedAt ? t : local;
  var other = main === t ? local : t;
  var cities = main.cities.slice();
  var ids = {};
  cities.forEach(function (c) { ids[c.id] = true; });
  other.cities.forEach(function (c) {
    if (!ids[c.id]) cities.push(c);
  });
  var record = Object.assign({}, main, { cities: cities });
  var changed = main === t || cities.length !== local.cities.length;
  return changed ? { action: "update", record: record } : { action: "same" };
}

// decides what to save on the device from what came from the spreadsheet
function decideReceived(localTrips, localExpenses, received) {
  var output = { trips: [], expenses: [] };
  var mapTrips = {};
  var mapExpenses = {};
  localTrips.forEach(function (t) { mapTrips[t.id] = t; });
  localExpenses.forEach(function (e) { mapExpenses[e.id] = e; });
  (received.trips || []).forEach(function (t) {
    var r = mergeTrip(mapTrips[t.id] || null, t);
    if (r.action === "new" || r.action === "update") output.trips.push(r.record);
  });
  (received.expenses || []).forEach(function (e) {
    var l = mapExpenses[e.id];
    if (!l) output.expenses.push(e);
    else if (l.creationMark === e.creationMark && e.updatedAt > l.updatedAt) output.expenses.push(e);
  });
  // conflict: this device's expense gets a new id, and the one already in the spreadsheet goes back to the original id
  (received.conflicts || []).forEach(function (c) {
    output.expenses.push(c.renamed);
    output.expenses.push(c.existing);
  });
  return output;
}

// ---- sync cycle ----
function syncCursor() {
  return Number(localStorage.getItem("norbertinho-seq")) || 0;
}

function syncStatus(text) {
  Array.prototype.forEach.call(document.querySelectorAll(".sync-status"), function (p) {
    p.textContent = text;
  });
}

var lastSyncAlert = "";

function syncAlert(text) {
  if (text === lastSyncAlert) return;
  if (typeof alertBox !== "function" || !confirmOverlay.hidden) return;
  lastSyncAlert = text;
  alertBox(text);
}

function showFinalStatus() {
  return list("queue").then(function (queue) {
    var unique = {};
    queue.forEach(function (item) { unique[item.entity + "|" + item.entityId] = true; });
    var n = Object.keys(unique).length;
    var when = localStorage.getItem("norbertinho-last-sync");
    var part = when ? " - last send: " + dateTimeBr(when) : "";
    syncStatus(n ? "spreadsheet: " + n + " change(s) waiting to be sent" + part : "spreadsheet: up to date" + part);
  });
}

function scheduleSync(ms) {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(function () { syncNow(); }, ms || 1500);
}

function syncCycle(session, round, accumulated) {
  if (round >= 40) return Promise.resolve(accumulated);
  return Promise.all([list("queue"), list("trips"), list("expenses")]).then(function (d) {
    var queue = d[0].slice().sort(function (x, y) { return x.createdAt < y.createdAt ? -1 : 1; });
    var chosen = {};
    var qty = 0;
    queue.forEach(function (item) {
      var key = item.entity + "|" + item.entityId;
      if (!chosen[key] && qty < BATCH_SIZE) {
        chosen[key] = true;
        qty++;
      }
    });
    var queueIds = queue.filter(function (item) {
      return chosen[item.entity + "|" + item.entityId];
    }).map(function (item) { return item.id; });
    var mapTrips = {};
    var mapExpenses = {};
    d[1].forEach(function (t) { mapTrips[t.id] = t; });
    d[2].forEach(function (e) { mapExpenses[e.id] = e; });
    var sendTrips = [];
    var sendExpenses = [];
    Object.keys(chosen).forEach(function (key) {
      var pos = key.indexOf("|");
      var type = key.slice(0, pos);
      var id = key.slice(pos + 1);
      if (type === "trips" && mapTrips[id]) sendTrips.push(mapTrips[id]);
      if (type === "expenses" && mapExpenses[id]) sendExpenses.push(mapExpenses[id]);
    });
    return callScript("sync", {
      user: session.user,
      token: session.token,
      since: syncCursor(),
      send: { trips: sendTrips, expenses: sendExpenses }
    }).then(function (response) {
      if (!response.ok) {
        accumulated.error = response.error || "error";
        accumulated.code = response.errorCode || "";
        return accumulated;
      }
      return applyReceived(response, queueIds).then(function () {
        localStorage.setItem("norbertinho-seq", String(response.seq));
        accumulated.ok = true;
        accumulated.sent += sendTrips.length + sendExpenses.length;
        accumulated.received += (response.trips || []).length + (response.expenses || []).length;
        accumulated.rejected = accumulated.rejected.concat(response.rejected || []);
        if (response.more || qty >= BATCH_SIZE) return syncCycle(session, round + 1, accumulated);
        return accumulated;
      });
    });
  });
}

function syncNow() {
  if (syncRunning) {
    syncRequested = true;
    return Promise.resolve({ ok: false, busy: true });
  }
  if (!navigator.onLine) {
    syncStatus("spreadsheet: no internet, changes stay on this device");
    return Promise.resolve({ ok: false });
  }
  syncRunning = true;
  return readSession().then(function (session) {
    if (!session) return { ok: false, noSession: true };
    syncStatus("spreadsheet: syncing…");
    return syncCycle(session, 0, { ok: false, sent: 0, received: 0, rejected: [] });
  }).catch(function (error) {
    return { ok: false, networkFailure: true, error: String(error && error.message || error) };
  }).then(function (r) {
    syncRunning = false;
    var later = syncRequested;
    syncRequested = false;
    var end;
    if (r.noSession) {
      end = Promise.resolve();
    } else if (r.code === "revoked") {
      end = Promise.resolve();
    } else if (r.networkFailure) {
      end = showFinalStatus().then(function () {
        syncStatus("spreadsheet: no response from the script, trying again shortly");
      });
    } else if (r.error) {
      end = showFinalStatus().then(function () {
        syncStatus("spreadsheet: could not sync (" + r.error + ")");
        syncAlert("spreadsheet sync failed. your data is safe on this device. reason: " + r.error);
      });
    } else {
      if (r.ok) localStorage.setItem("norbertinho-last-sync", new Date().toISOString());
      end = showFinalStatus().then(function () {
        if (r.rejected && r.rejected.length) {
          syncStatus("spreadsheet: " + r.rejected.length + " record(s) rejected by the script");
          syncAlert("spreadsheet rejected " + r.rejected.length + " record(s). they are saved on this device only. " + r.rejected.slice(0, 3).map(function (item) {
            return "reason: " + item.reason + " (id " + item.id + ")";
          }).join("; "));
        } else {
          lastSyncAlert = "";
        }
      });
    }
    return end.then(function () {
      if (typeof onSynced === "function") onSynced(r);
      if (later) scheduleSync(500);
      return r;
    });
  });
}
