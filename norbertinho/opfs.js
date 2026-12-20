// v0.1
// works in the background: writes and reads the internal copy (opfs).
// works in safari with createSyncAccessHandle, which only exists in a worker.
var queue = Promise.resolve();

self.onmessage = function (event) {
  var m = event.data;
  queue = queue.then(function () {
    return execute(m);
  }).then(function (response) {
    response.id = m.id;
    self.postMessage(response);
  }).catch(function (error) {
    self.postMessage({ id: m.id, ok: false, error: String(error) });
  });
};

async function execute(m) {
  var root = await navigator.storage.getDirectory();

  if (m.op === "write") {
    var handle = await root.getFileHandle(m.name, { create: true });
    var access = await handle.createSyncAccessHandle();
    try {
      var data = new TextEncoder().encode(m.text);
      access.write(data, { at: 0 });
      access.truncate(data.length);
      access.flush();
    } finally {
      access.close();
    }
    return { ok: true };
  }

  if (m.op === "read") {
    var reading = await root.getFileHandle(m.name);
    var file = await reading.getFile();
    return { ok: true, text: await file.text() };
  }

  if (m.op === "list") {
    var names = [];
    for await (var pair of root.entries()) {
      if (pair[1].kind === "file") names.push(pair[0]);
    }
    return { ok: true, names: names };
  }

  if (m.op === "delete") {
    await root.removeEntry(m.name);
    return { ok: true };
  }

  return { ok: false, error: "unknown operation" };
}
