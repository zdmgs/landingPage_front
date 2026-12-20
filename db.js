// v0.1
var database;

function openDatabase() {
  if (database) return Promise.resolve(database);
  return new Promise(function (resolve, reject) {
    var request = indexedDB.open("norbertinho", 2);
    request.onupgradeneeded = function () {
      var db = request.result;
      if (!db.objectStoreNames.contains("session")) db.createObjectStore("session", { keyPath: "id" });
      if (!db.objectStoreNames.contains("trips")) db.createObjectStore("trips", { keyPath: "id" });
      if (!db.objectStoreNames.contains("expenses")) db.createObjectStore("expenses", { keyPath: "id" });
      if (!db.objectStoreNames.contains("queue")) db.createObjectStore("queue", { keyPath: "id" });
    };
    request.onsuccess = function () {
      database = request.result;
      database.onclose = function () { database = null; };
      resolve(database);
    };
    request.onerror = function () { reject(request.error); };
  });
}

function readSession() {
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var request = db.transaction("session", "readonly").objectStore("session").get("current");
      request.onsuccess = function () { resolve(request.result || null); };
      request.onerror = function () { reject(request.error); };
    });
  });
}

function saveSession(user, token) {
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction("session", "readwrite");
      tx.objectStore("session").put({ id: "current", user: user, token: token });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

function list(store) {
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var request = db.transaction(store, "readonly").objectStore(store).getAll();
      request.onsuccess = function () { resolve(request.result || []); };
      request.onerror = function () { reject(request.error); };
    });
  });
}

function newId(user) {
  if (!crypto.randomUUID) throw new Error("safari without secure id");
  return user + "-" + crypto.randomUUID();
}

function writeToQueue(tx, creator, entity, entityId, op) {
  tx.objectStore("queue").put({
    id: newId(creator || "local"),
    entity: entity,
    entityId: entityId,
    op: op,
    createdAt: new Date().toISOString()
  });
}

function saveTrip(trip) {
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(["trips", "queue"], "readwrite");
      tx.objectStore("trips").put(trip);
      writeToQueue(tx, trip.creator, "trips", trip.id, trip.deletedAt ? "delete" : "save");
      tx.oncomplete = function () { afterSave(); resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

function saveExpense(expense) {
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(["expenses", "queue"], "readwrite");
      tx.objectStore("expenses").put(expense);
      writeToQueue(tx, expense.creator, "expenses", expense.id, expense.deletedAt ? "delete" : "save");
      tx.oncomplete = function () { afterSave(); resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

function deleteTrip(trip) {
  var now = new Date().toISOString();
  trip.deletedAt = now;
  trip.updatedAt = now;
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(["trips", "expenses", "queue"], "readwrite");
      tx.objectStore("trips").put(trip);
      var store = tx.objectStore("expenses");
      var request = store.getAll();
      request.onsuccess = function () {
        (request.result || []).forEach(function (expense) {
          if (expense.tripId === trip.id && !expense.deletedAt) {
            expense.deletedAt = now;
            expense.updatedAt = now;
            store.put(expense);
          }
        });
        writeToQueue(tx, trip.creator, "trips", trip.id, "delete");
      };
      tx.oncomplete = function () { afterSave(); resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

function afterSave() {
  mirrorAll();
  if (typeof scheduleSync === "function") scheduleSync(2000);
}

function clearSession() {
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction("session", "readwrite");
      tx.objectStore("session").delete("current");
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

// saves what came from the spreadsheet and removes already-sent items from the queue
function applyReceived(received, queueIds) {
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(["trips", "expenses", "queue"], "readwrite");
      var tripStore = tx.objectStore("trips");
      var expenseStore = tx.objectStore("expenses");
      var queueStore = tx.objectStore("queue");
      queueIds.forEach(function (id) { queueStore.delete(id); });
      var requestTrips = tripStore.getAll();
      var requestExpenses = expenseStore.getAll();
      var localTrips = null;
      var localExpenses = null;
      function whenReady() {
        if (!localTrips || !localExpenses) return;
        var plan = decideReceived(localTrips, localExpenses, received);
        plan.trips.forEach(function (t) { tripStore.put(t); });
        plan.expenses.forEach(function (e) { expenseStore.put(e); });
      }
      requestTrips.onsuccess = function () { localTrips = requestTrips.result || []; whenReady(); };
      requestExpenses.onsuccess = function () { localExpenses = requestExpenses.result || []; whenReady(); };
      tx.oncomplete = function () { mirrorAll(); resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

// writes everything at once: either all of it goes in, or none of it
function applyMerge(plan, user) {
  return openDatabase().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(["trips", "expenses", "queue"], "readwrite");
      plan.trips.forEach(function (trip) {
        tx.objectStore("trips").put(trip);
        writeToQueue(tx, user, "trips", trip.id, trip.deletedAt ? "delete" : "save");
      });
      plan.expenses.forEach(function (expense) {
        tx.objectStore("expenses").put(expense);
        writeToQueue(tx, user, "expenses", expense.id, expense.deletedAt ? "delete" : "save");
      });
      tx.oncomplete = function () { afterSave(); resolve(); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}

function clearAll() {
  localStorage.removeItem("norbertinho-active-trip");
  Object.keys(localStorage).forEach(function (key) {
    if (key.indexOf("norbertinho-last-backup-") === 0 || key.indexOf("norbertinho-last-city-") === 0 || key === "norbertinho-mirror" || key === "norbertinho-seq" || key === "norbertinho-last-sync") {
      localStorage.removeItem(key);
    }
  });
  if (database) {
    database.close();
    database = null;
  }
  return clearMirror().then(function () {
    return new Promise(function (resolve) {
      var request = indexedDB.deleteDatabase("norbertinho");
      request.onsuccess = function () { resolve(); };
      request.onerror = function () { resolve(); };
      request.onblocked = function () { resolve(); };
    });
  });
}

// ---- internal copy (opfs), one file per trip ----
var opfsWorker = null;
var opfsSeq = 0;
var opfsPending = {};

function opfsAvailable() {
  return !!(window.Worker && navigator.storage && navigator.storage.getDirectory);
}

function opfs(op, data) {
  return new Promise(function (resolve) {
    if (!opfsAvailable()) {
      resolve({ ok: false, error: "unavailable" });
      return;
    }
    try {
      if (!opfsWorker) {
        opfsWorker = new Worker("opfs.js");
        opfsWorker.onmessage = function (event) {
          var done = opfsPending[event.data.id];
          if (done) {
            delete opfsPending[event.data.id];
            done(event.data);
          }
        };
        opfsWorker.onerror = function () {
          Object.keys(opfsPending).forEach(function (id) {
            opfsPending[id]({ ok: false, error: "worker failed" });
          });
          opfsPending = {};
          opfsWorker = null;
        };
      }
      var id = ++opfsSeq;
      opfsPending[id] = resolve;
      opfsWorker.postMessage(Object.assign({ id: id, op: op }, data || {}));
      setTimeout(function () {
        if (opfsPending[id]) {
          delete opfsPending[id];
          resolve({ ok: false, error: "took too long" });
        }
      }, 10000);
    } catch (error) {
      resolve({ ok: false, error: String(error) });
    }
  });
}

function buildFile(trip, expenses, user) {
  return {
    format: "norbertinho-backup",
    version: 1,
    generatedAt: new Date().toISOString(),
    user: user || "",
    trip: trip,
    expenses: expenses.filter(function (expense) { return expense.tripId === trip.id; })
  };
}

function mirrorAll() {
  return Promise.all([list("trips"), list("expenses")]).then(function (pair) {
    return Promise.all(pair[0].map(function (trip) {
      return opfs("write", {
        name: "trip-" + trip.id + ".json",
        text: JSON.stringify(buildFile(trip, pair[1]))
      });
    }));
  }).then(function (results) {
    var ok = results.every(function (r) { return r.ok; });
    localStorage.setItem("norbertinho-mirror", ok ? new Date().toISOString() : "failed");
  }).catch(function () {
    localStorage.setItem("norbertinho-mirror", "failed");
  });
}

function clearMirror() {
  return opfs("list").then(function (response) {
    if (!response.ok) return;
    return Promise.all(response.names.map(function (name) {
      return opfs("delete", { name: name });
    }));
  });
}
