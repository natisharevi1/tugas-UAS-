// Uji asap (smoke test) untuk aplikasi yang sedang berjalan — lokal maupun hasil deploy.
//
// Pemakaian:
//   npm run smoke                                  (default http://127.0.0.1:3100)
//   npm run smoke -- https://domain-vercel.app     (URL produksi)
//
// Akun demo dapat diganti lewat environment:
//   SMOKE_EMAIL=... SMOKE_PASSWORD=... npm run smoke -- https://...
//
// Skrip ini hanya memakai fetch bawaan Node (tanpa dependency tambahan) dan tidak menulis
// apa pun ke database, kecuali percobaan POST yang memang diharapkan ditolak (401).

const base = (process.argv[2] ?? process.env.BASE_URL ?? "http://127.0.0.1:3100").replace(/\/+$/, "");
const email = process.env.SMOKE_EMAIL ?? "user@skinmatch.demo";
const password = process.env.SMOKE_PASSWORD ?? "user1234";
const timeout = 15000;

const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "OK   " : "GAGAL"}  ${name}${detail ? " — " + detail : ""}`);
}

async function request(path, options = {}) {
  return fetch(base + path, { ...options, signal: AbortSignal.timeout(timeout), redirect: "manual" });
}

function cookieFrom(response) {
  const list = response.headers.getSetCookie?.() ?? [];
  const raw = list[0] ?? response.headers.get("set-cookie") ?? "";
  return raw.split(";")[0];
}

async function main() {
  console.log(`Uji asap ke ${base}\n`);

  // 1. Halaman utama tampil.
  try {
    const res = await request("/");
    const html = await res.text();
    record("Landing /", res.status === 200 && /skinmatch/i.test(html), `status ${res.status}`);
  } catch (error) {
    record("Landing /", false, String(error.message));
  }

  // 2. Data publik: produk dan pertanyaan kuesioner.
  let productCount = 0;
  try {
    const res = await request("/api/products");
    const body = await res.json();
    productCount = Array.isArray(body.products) ? body.products.length : 0;
    record("GET /api/products", res.status === 200 && productCount > 0, `${productCount} produk`);
  } catch (error) {
    record("GET /api/products", false, String(error.message));
  }

  let questionCount = 0;
  try {
    const res = await request("/api/quiz-questions");
    const body = await res.json();
    questionCount = Array.isArray(body.questions) ? body.questions.length : 0;
    record("GET /api/quiz-questions", res.status === 200 && questionCount > 0, `${questionCount} pertanyaan aktif`);
  } catch (error) {
    record("GET /api/quiz-questions", false, String(error.message));
  }

  // 3. Endpoint terlindungi harus menolak tamu.
  try {
    const res = await request("/api/assessments");
    record("GET /api/assessments tanpa sesi = 401", res.status === 401, `status ${res.status}`);
  } catch (error) {
    record("GET /api/assessments tanpa sesi = 401", false, String(error.message));
  }

  try {
    const res = await request("/api/admin/dashboard");
    record("GET /api/admin/dashboard tanpa sesi = 401", res.status === 401, `status ${res.status}`);
  } catch (error) {
    record("GET /api/admin/dashboard tanpa sesi = 401", false, String(error.message));
  }

  // 4. Login akun demo, lalu akses data miliknya.
  let cookie = "";
  try {
    const res = await request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    cookie = cookieFrom(res);
    record("POST /api/auth/login demo", res.status === 200 && cookie.length > 0, `status ${res.status}, cookie ${cookie ? "ada" : "tidak ada"}`);
  } catch (error) {
    record("POST /api/auth/login demo", false, String(error.message));
  }

  if (cookie) {
    try {
      const res = await request("/api/assessments", { headers: { cookie } });
      const body = await res.json();
      const list = Array.isArray(body.assessments) ? body.assessments : [];
      const latest = list[0]?.id;
      record("GET /api/assessments dengan sesi", res.status === 200, `${list.length} hasil${latest ? `, terbaru #${latest}` : ""}`);

      if (latest) {
        const page = await request(`/hasil/${latest}`, { headers: { cookie } });
        record(`Halaman /hasil/${latest}`, page.status === 200, `status ${page.status}`);
      }
    } catch (error) {
      record("GET /api/assessments dengan sesi", false, String(error.message));
    }

    // 5. Pengguna biasa tidak boleh membuka API admin.
    try {
      const res = await request("/api/admin/dashboard", { headers: { cookie } });
      record("GET /api/admin/dashboard sebagai pengguna = 403", res.status === 403, `status ${res.status}`);
    } catch (error) {
      record("GET /api/admin/dashboard sebagai pengguna = 403", false, String(error.message));
    }
  }

  const failed = results.filter((item) => !item.ok);
  console.log(`\n${results.length - failed.length}/${results.length} pemeriksaan lolos.`);
  if (failed.length > 0) {
    console.log("Yang gagal: " + failed.map((item) => item.name).join("; "));
    process.exitCode = 1;
  }
}

await main();
