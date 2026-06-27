// PocketBase hook placeholder for future expedition claim validation.
// ES5 syntax only. Do not use timer APIs in hooks.

onRecordBeforeCreateRequest(function (e) {
  return e.next();
}, "game_events");
