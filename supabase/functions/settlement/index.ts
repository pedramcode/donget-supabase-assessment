// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const supabaseUrl = Deno.env.get("SUPABASE_URL")!
const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!
const supabase = createClient(supabaseUrl, supabaseKey)

Deno.serve(async (req) => {
  const { groupId } = await req.json()
  if (!groupId) {
    return new Response(
      JSON.stringify({ error: "Missing groupId" }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    )
  }

  const sql = `
    WITH exp AS (
      SELECT
        "paidBy",
        SUM("amount") AS paid
      FROM expences
      WHERE "groupId" = $1
      GROUP BY "paidBy"
    ),
    total AS (
      SELECT SUM("amount") AS sum FROM expences WHERE "groupId" = $1
    ),
    users AS (
      SELECT COUNT(DISTINCT "paidBy") AS cnt FROM expences WHERE "groupId" = $1
    ),
    avg AS (
      SELECT sum / NULLIF(cnt, 0) AS avg FROM total, users
    )
    SELECT
      $1 AS "groupId",
      t.sum,
      e."paidBy" AS "user",
      (a.avg - e.paid) AS "amount"
    FROM exp e, total t, avg a
  `
  const { data, error } = await supabase.rpc('execute_sql', {
    sql,
    params: [groupId]
  })

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    )
  }

  return new Response(
    JSON.stringify(data),
    { headers: { "Content-Type": "application/json" } },
  )
})
