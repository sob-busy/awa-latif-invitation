fetch("http://127.0.0.1:8099/").then(async (r) => {
  const t = await r.text();
  console.log("STATUS", r.status, "LEN", t.length);
}).catch((e) => console.log("ERR", e.message));
