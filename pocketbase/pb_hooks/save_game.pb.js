// PocketBase hook for server-side save validation.
// ES5 syntax only. Do not use timer APIs in hooks.

function requireSaveData(record) {
  var saveData = record.get("save_data");
  if (saveData === null || typeof saveData !== "object") {
    throw new Error("save_data JSON is required.");
  }
}

function ensureSyncDates(record) {
  var now = new Date().toISOString();
  if (!record.get("updated_at")) {
    record.set("updated_at", now);
  }
  if (!record.get("last_calculated_at")) {
    record.set("last_calculated_at", record.get("updated_at"));
  }
}

function validatePlayerSave(record) {
  requireSaveData(record);
  ensureSyncDates(record);
}

onRecordBeforeUpdateRequest(function (e) {
  validatePlayerSave(e.record);
  return e.next();
}, "player_save");

onRecordBeforeCreateRequest(function (e) {
  validatePlayerSave(e.record);
  return e.next();
}, "player_save");
