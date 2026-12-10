import { createClient } from "@supabase/supabase-js";
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const agora = new Date().toISOString();

const { data: arqs, error } = await sb.from("arquivos").select("path").lt("expires_at", agora);
if (error) throw error;
if (arqs.length) {
  const r = await sb.storage.from("arquivos").remove(arqs.map(a => a.path));
  if (r.error) throw r.error;
  await sb.from("arquivos").delete().lt("expires_at", agora);
}
await sb.from("links").delete().lt("expires_at", agora);
console.log("Arquivos apagados:", arqs.length);