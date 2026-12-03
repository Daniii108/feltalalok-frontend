const baseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
let csrfToken;

// The backend keeps its API messages; translate them before showing them in the UI.
const errorMessages = new Map([
  ['Invalid username or password.', 'Hibás felhasználónév vagy jelszó.'],
  ['Authentication required. Please log in.', 'A folytatáshoz jelentkezz be.'],
  ['Only administrators can change records.', 'Csak az adminisztrátorok módosíthatják a rekordokat.'],
  ['Administrator access required.', 'Ehhez a művelethez adminisztrátori jogosultság szükséges.'],
  ['Message is required.', 'Az üzenet megadása kötelező.'],
  ['Message must not exceed 2000 characters.', 'Az üzenet legfeljebb 2000 karakter lehet.'],
  ['Invalid message fields.', 'Ellenőrizd az üzenet mezőit.'],
  ['Unable to send message. Please try again.', 'Az üzenet küldése nem sikerült. Próbáld újra.'],
  ['Invalid or missing CSRF token.', 'A biztonsági ellenőrzés sikertelen. Frissítsd az oldalt, majd próbáld újra.'],
  ['Too many session requests. Try again later.', 'Túl sok kérés érkezett. Próbáld újra később.'],
  ['Too many authentication attempts. Try again later.', 'Túl sok bejelentkezési kísérlet történt. Próbáld újra később.'],
  ['Session service is temporarily unavailable.', 'A munkamenet-kezelés átmenetileg nem érhető el. Próbáld újra később.'],
  ['Authentication is temporarily unavailable.', 'A hitelesítés átmenetileg nem érhető el. Próbáld újra később.'],
  ['Login is temporarily unavailable.', 'A bejelentkezés átmenetileg nem érhető el. Próbáld újra később.'],
  ['Unable to log out. Please try again.', 'Nem sikerült kijelentkezni. Próbáld újra.'],
  ['Unable to load researchers and inventions.', 'Nem sikerült betölteni a kutatókat és a találmányokat. Próbáld újra.'],
  ['Provide a positive numeric code, valid fields, and an array of connection codes. Codes cannot be changed.', 'Adj meg pozitív egész azonosítót és érvényes adatokat. A meglévő azonosító nem módosítható.'],
  ['This numeric code already exists.', 'Ez az azonosító már létezik. Válassz másikat.'],
  ['Record not found.', 'A rekord nem található.'],
  ['A linked researcher or invention no longer exists.', 'Az egyik kapcsolódó kutató vagy találmány már nem létezik. Frissítsd a listát.'],
  ['Invalid record fields.', 'A megadott adatok érvénytelenek. Ellenőrizd a mezőket.'],
  ['Unable to save changes. Please try again.', 'Nem sikerült menteni a módosításokat. Próbáld újra.'],
  ['Collection not found.', 'A gyűjtemény nem található.'],
  ['Request body is too large.', 'Túl sok adatot küldtél. Csökkentsd az adatok mennyiségét.'],
  ['Invalid JSON body.', 'A küldött adatok formátuma érvénytelen.'],
]);

const statusMessages = {
  400: 'A megadott adatok érvénytelenek. Ellenőrizd a mezőket.',
  401: 'A munkameneted lejárt. Jelentkezz be újra.',
  403: 'Nincs jogosultságod ehhez a művelethez.',
  404: 'A kért adat nem található.',
  409: 'Az adat már létezik, vagy időközben megváltozott. Frissítsd a listát.',
  413: 'Túl sok adatot küldtél. Csökkentsd az adatok mennyiségét.',
  429: 'Túl sok kérés érkezett. Próbáld újra később.',
  503: 'A szolgáltatás átmenetileg nem érhető el. Próbáld újra később.',
};

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      credentials: 'include',
      signal,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(method !== 'GET' && csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Nem sikerült elérni a kiszolgálót. Ellenőrizd az internetkapcsolatot, majd próbáld újra.', 0);
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('A kiszolgáló váratlan választ adott. Próbáld újra.', response.status);
  }
  if (!response.ok) {
    const message = errorMessages.get(data?.message) || statusMessages[response.status] || 'A művelet nem sikerült. Próbáld újra később.';
    const fields = {};
    for (const field of ['message']) {
      if (errorMessages.has(data?.errors?.[field])) fields[field] = errorMessages.get(data.errors[field]);
    }
    throw new ApiError(message, response.status, fields);
  }
  if (data.csrfToken) csrfToken = data.csrfToken;
  return data;
}

export async function login(username, password) {
  await request('/csrf-token');
  return request('/login', { method: 'POST', body: { username, password } });
}
