// PocketBase hook placeholder for future offline reward validation.
// ES5 syntax only. Do not use timer APIs in hooks.

function calculateOfflineShells(aquariumLevel, discoveredCount, rareBonus, offlineSeconds) {
  var cappedSeconds = Math.min(offlineSeconds, 2 * 60 * 60);
  var shellsPerSecond = aquariumLevel * 0.2 + discoveredCount * 0.05 + rareBonus;
  return Math.floor(shellsPerSecond * cappedSeconds * 0.8);
}

onRecordBeforeUpdateRequest(function (e) {
  return e.next();
}, "player_save");
