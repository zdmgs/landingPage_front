import { createClient } from "@supabase/supabase-js";
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const agora = new Date().toISOString();

const { data: arqs, error: e1 } = await sb.from("arquivos").select("path").lt("expires_at", agora);
if (e1) throw e1;
if (arqs.length) {
  const r = await sb.storage.from("arquivos").remove(arqs.map(a => a.path));
  if (r.error) throw r.error;
  const { error: e2 } = await sb.from("arquivos").delete().lt("expires_at", agora);
  if (e2) throw e2;
}
console.log("Arquivos apagados:", arqs.length);

const { data: lks, error: e3 } = await sb.from("links").delete().lt("expires_at", agora).select("code");
if (e3) throw e3;
console.log("Links apagados:", lks.length);
