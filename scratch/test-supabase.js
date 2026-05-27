const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Manually parse .env.local
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const value = parts.slice(1).join('=').trim();
    env[key] = value;
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testInsert() {
  console.log("Testing INSERT on problems table...");
  const problem = {
    original_text: "Lingerie underwire keeps poking through the fabric after 2 washes",
    translated_text: "Lingerie underwire keeps poking through the fabric after 2 washes",
    detected_language: "english",
    category: "innerwear",
    issue_type: "underwire",
    suggested_title: "Underwire poking through lingerie fabric",
    severity: "high",
    sentiment: "frustrated",
    confidence: 0.95,
    user_edited: true,
    city: "Mumbai",
    state: "Maharashtra",
    major_outfit_source: "Zivame"
  };

  const { data, error } = await supabase.from('problems').insert(problem).select();
  if (error) {
    console.error("Error inserting:", error);
  } else {
    console.log("Insert success! Record:", data);
  }
}

testInsert();
