import { supabase } from './supabaseClient';

// Read script URL and API key from environment
const scriptUrl = process.env.GOOGLE_SHEETS_SCRIPT_URL;
const sheetsApiKey = process.env.GOOGLE_SHEETS_API_KEY;
const isMock = !scriptUrl || scriptUrl.includes('placeholder') || scriptUrl === '';
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// In-memory cache for server-side sheets data
let sheetsCache = null;
let sheetsCacheTime = 0;
const CACHE_TTL = 30000; // 30 seconds

const defaultCsvUrl = 'https://docs.google.com/spreadsheets/d/1GC_Z-TFGdTdyVIWJkUtziaYF3o1mc_ANNRznHpPF5GY/export?format=csv';
const csvUrl = process.env.GOOGLE_SHEETS_CSV_URL || defaultCsvUrl;

// ---- CSV Parser Helper ----
function parseCSV(text) {
  const lines = [];
  let row = [""];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        row[row.length - 1] += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push("");
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++; // skip \n
      }
      lines.push(row);
      row = [""];
    } else {
      row[row.length - 1] += char;
    }
  }
  if (row.length > 1 || row[0] !== "") {
    lines.push(row);
  }
  return lines;
}

// ---- Mock Data Store (in-memory, for local dev without Google Sheets url) ----
let mockProblems = [
  {
    id: '1', original_text: 'Yaar kurti mein pockets hi nahi hote, phone kahan rakhein?',
    translated_text: "Kurtis don't have pockets, where do I keep my phone?",
    detected_language: 'hinglish', category: 'kurtis', issue_type: 'utility',
    suggested_title: 'Lack of pockets in Kurtis', severity: 'high', sentiment: 'frustrated',
    confidence: 0.94, vote_count: 542, status: 'open', user_edited: false,
    major_outfit_source: 'Myntra',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: '2', original_text: 'Jeans 2 mahine mein fade ho jaati hai, color pakka nahi hota',
    translated_text: 'Jeans fade within 2 months, color is not lasting',
    detected_language: 'hinglish', category: 'jeans', issue_type: 'fading',
    suggested_title: 'Rapid color fading in Jeans', severity: 'high', sentiment: 'frustrated',
    confidence: 0.91, vote_count: 387, status: 'open', user_edited: false,
    major_outfit_source: 'Zara',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: '3', original_text: 'Activewear mein proper support nahi milta, especially during running',
    translated_text: 'Activewear does not provide proper support, especially during running',
    detected_language: 'hinglish', category: 'activewear', issue_type: 'support',
    suggested_title: 'Inadequate support in Activewear', severity: 'high', sentiment: 'disappointed',
    confidence: 0.89, vote_count: 298, status: 'open', user_edited: false,
    major_outfit_source: 'Decathlon',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: '4', original_text: 'Myntra readymade blouses have terrible padding. The cups are stitched too high up and they don\'t align with natural chest lines, plus the armholes are cut so tight they dig in and cause raw chafing by the end of the day.',
    translated_text: "Myntra readymade blouses have terrible padding. The cups are stitched too high up and they don't align with natural chest lines, plus the armholes are cut so tight they dig in and cause raw chafing by the end of the day.",
    detected_language: 'english', category: 'sarees', issue_type: 'cups',
    suggested_title: 'Poor padded cup alignment & tight armholes in readymade blouses', severity: 'high', sentiment: 'frustrated',
    confidence: 0.93, vote_count: 245, status: 'open', user_edited: false,
    major_outfit_source: 'Myntra',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: '5', original_text: 'The elastic waistband on standard brand leggings is so thin and hard it literally bruises my skin. After sitting for 2 hours, it rolls down and digs into my lower belly, leaving deep red marks.',
    translated_text: "The elastic waistband on standard brand leggings is so thin and hard it literally bruises my skin. After sitting for 2 hours, it rolls down and digs into my lower belly, leaving deep red marks.",
    detected_language: 'english', category: 'bottomwear', issue_type: 'elastic',
    suggested_title: 'Tight elastic waistband rolling and bruising skin', severity: 'medium', sentiment: 'annoyed',
    confidence: 0.90, vote_count: 184, status: 'open', user_edited: false,
    major_outfit_source: 'Go Colors',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: '6', original_text: 'Ajio seller advertised this Kurti set as "100% Cotton". When it arrived, it felt incredibly scratchy and hot. Checked the inner tag, and it was 80% polyester! When I tried to return it, the pickup was cancelled twice by the delivery agent for no reason.',
    translated_text: "Ajio seller advertised this Kurti set as \"100% Cotton\". When it arrived, it felt incredibly scratchy and hot. Checked the inner tag, and it was 80% polyester! When I tried to return it, the pickup was cancelled twice by the delivery agent for no reason.",
    detected_language: 'english', category: 'kurtis', issue_type: 'fabric',
    suggested_title: 'Polyester blend sold as pure cotton and return pickup jank', severity: 'high', sentiment: 'angry',
    confidence: 0.95, vote_count: 312, status: 'open', user_edited: false,
    major_outfit_source: 'Ajio',
    created_at: new Date(Date.now() - 86400000 * 6).toISOString()
  },
  {
    id: '7', original_text: 'Readymade backless/deep-neck blouses from Amazon have zero structure. The shoulders keep slipping off constantly. I had to stitch custom safety pin loops just to keep my bra straps hidden and the blouse from falling off.',
    translated_text: "Readymade backless/deep-neck blouses from Amazon have zero structure. The shoulders keep slipping off constantly. I had to stitch custom safety pin loops just to keep my bra straps hidden and the blouse from falling off.",
    detected_language: 'english', category: 'sarees', issue_type: 'back_gaping',
    suggested_title: 'Shoulder straps slipping off in deep-neck readymade blouses', severity: 'medium', sentiment: 'disappointed',
    confidence: 0.88, vote_count: 156, status: 'open', user_edited: false,
    major_outfit_source: 'Amazon',
    created_at: new Date(Date.now() - 86400000 * 7).toISOString()
  },
  {
    id: '8', original_text: 'Bought a gorgeous Kurti from FabIndia, but after just one delicate hand wash, the side seams completely unravelled and the fabric tore at the slits. The seam allowance was so narrow (barely 2mm) that it was bound to rip.',
    translated_text: "Bought a gorgeous Kurti from FabIndia, but after just one delicate hand wash, the side seams completely unravelled and the fabric tore at the slits. The seam allowance was so narrow (barely 2mm) that it was bound to rip.",
    detected_language: 'english', category: 'kurtis', issue_type: 'durability',
    suggested_title: 'Unravelling side seams and insufficient seam allowance', severity: 'high', sentiment: 'frustrated',
    confidence: 0.92, vote_count: 221, status: 'open', user_edited: false,
    major_outfit_source: 'FabIndia',
    created_at: new Date(Date.now() - 86400000 * 8).toISOString()
  },
  {
    id: '9', original_text: 'Cotton petticoat drawstrings are a form of torture. To support a heavy organza or silk saree, you have to tie the drawstring so tight it cuts into the hip bone, leaving raw friction burns. Why can\'t we have wide, soft waistband petticoats?',
    translated_text: "Cotton petticoat drawstrings are a form of torture. To support a heavy organza or silk saree, you have to tie the drawstring so tight it cuts into the hip bone, leaving raw friction burns. Why can't we have wide, soft waistband petticoats?",
    detected_language: 'english', category: 'sarees', issue_type: 'petticoat',
    suggested_title: 'Drawstring waistband cutting into hips and causing friction burns', severity: 'high', sentiment: 'angry',
    confidence: 0.94, vote_count: 420, status: 'open', user_edited: false,
    major_outfit_source: 'Local Brand',
    created_at: new Date(Date.now() - 86400000 * 9).toISOString()
  }
];
let mockVotes = {};
let mockFeedback = [];

// ---- Google Sheets Driver ----
export const db = {
  async getProblems({ category, sort = 'votes', limit = 50 } = {}) {
    if (isMock) {
      let results = [...mockProblems];
      if (category && category !== 'all') results = results.filter(p => p.category === category);
      if (sort === 'votes') results.sort((a, b) => b.vote_count - a.vote_count);
      else if (sort === 'newest') results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { data: results.slice(0, limit), error: null };
    }

    try {
      const now = Date.now();
      let results;

      if (sheetsCache && (now - sheetsCacheTime < CACHE_TTL)) {
        results = [...sheetsCache];
      } else {
        const res = await fetch(csvUrl, { next: { revalidate: 30 }, cache: 'force-cache' });
        if (!res.ok) throw new Error('Failed to fetch spreadsheet CSV');
        const text = await res.text();
        const lines = parseCSV(text);
        if (lines.length <= 1) {
          results = [];
        } else {
          const headers = lines[0].map(h => h.trim().toLowerCase());
          
          const getColIdx = (names) => {
            for (let name of names) {
              const idx = headers.indexOf(name.toLowerCase());
              if (idx !== -1) return idx;
            }
            return -1;
          };

          const idIdx = getColIdx(['id']);
          const dateIdx = getColIdx(['date']);
          const timeIdx = getColIdx(['time']);
          const feedbackIdx = getColIdx(['feedback', 'message']);
          const categoryIdx = getColIdx(['category']);
          const titleIdx = getColIdx(['suggested title', 'title', 'suggested_title']);
          const typeIdx = getColIdx(['issue type', 'type', 'issue_type']);
          const votesIdx = getColIdx(['votes', 'vote_count']);
          const statusIdx = getColIdx(['status']);
          const langIdx = getColIdx(['language', 'lang']);
          const cityIdx = getColIdx(['city']);
          const stateIdx = getColIdx(['state']);
          const sourceIdx = getColIdx(['major outfit source', 'source', 'major_outfit_source']);
          const transIdx = getColIdx(['translated text', 'translated_text']);
          const sevIdx = getColIdx(['severity']);
          const sentIdx = getColIdx(['sentiment']);
          const confIdx = getColIdx(['confidence']);
          const editIdx = getColIdx(['user edited', 'user_edited']);

          results = lines.slice(1)
            .filter(row => {
              const val = feedbackIdx !== -1 ? row[feedbackIdx] : '';
              return val && val.trim() !== '' && val.trim().toLowerCase() !== 'feedback';
            })
            .map((row, idx) => {
              const originalText = feedbackIdx !== -1 ? row[feedbackIdx] : '';
              const category = categoryIdx !== -1 ? row[categoryIdx] : 'general';
              const date = dateIdx !== -1 ? row[dateIdx] : '';
              const time = timeIdx !== -1 ? row[timeIdx] : '';
              const transVal = transIdx !== -1 ? row[transIdx] : '';
              
              let createdAt = new Date().toISOString();
              if (date || time) {
                const d = date && date !== '00:00:00' ? date : new Date().toISOString().split('T')[0];
                const t = time && time !== '00:00:00' ? time : '00:00:00';
                let parsed = new Date(`${d}T${t}Z`);
                if (isNaN(parsed.getTime())) {
                  parsed = new Date(`${d} ${t}`);
                }
                if (!isNaN(parsed.getTime())) {
                  createdAt = parsed.toISOString();
                }
              }
              
              return {
                id: idIdx !== -1 && row[idIdx] ? row[idIdx] : `row-${idx + 1}`,
                original_text: originalText,
                translated_text: transVal || originalText,
                detected_language: (langIdx !== -1 ? row[langIdx] : '') || 'en',
                category: category || 'general',
                issue_type: (typeIdx !== -1 ? row[typeIdx] : '') || 'general',
                suggested_title: (titleIdx !== -1 ? row[titleIdx] : '') || 'Feedback Entry',
                severity: (sevIdx !== -1 ? row[sevIdx] : '') || 'medium',
                sentiment: (sentIdx !== -1 ? row[sentIdx] : '') || 'neutral',
                confidence: confIdx !== -1 && row[confIdx] ? Number(row[confIdx]) : 0.8,
                vote_count: votesIdx !== -1 && row[votesIdx] ? Number(row[votesIdx]) : 0,
                status: (statusIdx !== -1 ? row[statusIdx] : '') || 'open',
                user_edited: editIdx !== -1 ? row[editIdx] === 'TRUE' : false,
                city: (cityIdx !== -1 ? row[cityIdx] : '') || '',
                state: (stateIdx !== -1 ? row[stateIdx] : '') || '',
                major_outfit_source: (sourceIdx !== -1 ? row[sourceIdx] : '') || '',
                created_at: createdAt
              };
            });

          sheetsCache = results;
          sheetsCacheTime = now;
        }
      }

      let filteredResults = [...results];
      if (category && category !== 'all') filteredResults = filteredResults.filter(p => p.category === category);
      if (sort === 'votes') filteredResults.sort((a, b) => b.vote_count - a.vote_count);
      else if (sort === 'newest') filteredResults.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      return { data: filteredResults.slice(0, limit), error: null };
    } catch (err) {
      console.error('Error fetching problems from sheets:', err);
      return { data: null, error: err };
    }
  },

  async createProblem(problem) {
    if (isMock) {
      const newProblem = { id: String(Date.now()), vote_count: 0, status: 'open', created_at: new Date().toISOString(), ...problem };
      mockProblems.unshift(newProblem);
      return { data: newProblem, error: null };
    }

    try {
      const id = crypto.randomUUID();
      const date = new Date().toISOString().split('T')[0];
      const time = new Date().toTimeString().split(' ')[0];
      const payload = {
        action: 'create',
        id,
        date,
        time,
        feedback: problem.original_text,
        category: problem.category,
        suggested_title: problem.suggested_title,
        issue_type: problem.issue_type,
        language: problem.detected_language,
        city: problem.city,
        state: problem.state,
        major_outfit_source: problem.major_outfit_source,
        translated_text: problem.translated_text,
        severity: problem.severity,
        sentiment: problem.sentiment,
        confidence: problem.confidence,
        user_edited: problem.user_edited
      };

      if (sheetsApiKey) {
        payload.secret = sheetsApiKey;
      }

      const headers = { 'Content-Type': 'application/json' };
      if (sheetsApiKey) {
        headers['X-Prolve-Secret'] = sheetsApiKey;
      }

      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to append row to Sheets');
      const responseText = await res.text();
      const responseData = JSON.parse(responseText);
      if (responseData.status === 'error') throw new Error(responseData.message);

      if (supabase) {
        try {
          const { error: pgError } = await supabase.from('problems').insert([{
            id,
            original_text: problem.original_text,
            translated_text: problem.translated_text,
            detected_language: problem.detected_language,
            category: problem.category,
            issue_type: problem.issue_type,
            suggested_title: problem.suggested_title,
            severity: problem.severity,
            sentiment: problem.sentiment,
            confidence: problem.confidence,
            vote_count: 0,
            status: 'open',
            user_edited: !!problem.user_edited,
            city: problem.city,
            state: problem.state,
            major_outfit_source: problem.major_outfit_source,
            created_at: `${date}T${time}Z`
          }]);
          if (pgError) console.error('Error creating problem in Supabase:', pgError);
        } catch (err) {
          console.error('Unexpected error creating problem in Supabase:', err);
        }
      }

      sheetsCache = null;
      return { data: { ...problem, id, created_at: `${date}T${time}Z` }, error: null };
    } catch (err) {
      console.error('Error creating problem in sheets:', err);
      return { data: null, error: err };
    }
  },

  async voteProblem(problemId, voterCookie) {
    if (isMock) {
      const key = `${problemId}_${voterCookie}`;
      if (mockVotes[key]) return { data: null, error: { message: 'Already voted' } };
      mockVotes[key] = true;
      const problem = mockProblems.find(p => p.id === problemId);
      if (problem) problem.vote_count += 1;
      return { data: { vote_count: problem?.vote_count }, error: null };
    }

    if (supabase) {
      if (!uuidRegex.test(problemId)) {
        return { data: null, error: { message: 'Invalid problem ID format' } };
      }
      try {
        // Fetch current problem details to sync/ensure row exists in Supabase
        const { data: problems } = await this.getProblems({ limit: 10000 });
        const problem = problems?.find(p => p.id === problemId);
        if (!problem) {
          return { data: null, error: { message: 'Problem not found' } };
        }

        // Check if the problem exists in Supabase first
        const { data: existingProblem, error: checkError } = await supabase
          .from('problems')
          .select('id')
          .eq('id', problemId)
          .maybeSingle();

        if (checkError) {
          console.error('Error checking problem existence in Supabase:', checkError);
        }

        // If it doesn't exist, insert it as a placeholder to satisfy the FK constraint.
        // We set vote_count to 0 and status to 'open' to satisfy the public INSERT policy.
        if (!existingProblem) {
          const { error: insertError } = await supabase.from('problems').insert([{
            id: problem.id,
            original_text: problem.original_text,
            translated_text: problem.translated_text,
            detected_language: problem.detected_language,
            category: problem.category,
            issue_type: problem.issue_type,
            suggested_title: problem.suggested_title,
            severity: problem.severity,
            sentiment: problem.sentiment,
            confidence: problem.confidence,
            vote_count: 0,
            status: 'open',
            user_edited: !!problem.user_edited,
            city: problem.city,
            state: problem.state,
            major_outfit_source: problem.major_outfit_source,
            created_at: problem.created_at
          }]);

          if (insertError && insertError.code !== '23505') { // Ignore duplicate key
            console.error('Error inserting problem in Supabase:', insertError);
            return { data: null, error: insertError };
          }
        }

        // Record the vote in Supabase (violating unique constraint means already voted)
        const { error: voteError } = await supabase.from('votes').insert([{
          problem_id: problemId,
          voter_cookie: voterCookie
        }]);

        if (voteError) {
          if (voteError.code === '23505') { // Postgres unique_violation code
            return { data: null, error: { message: 'Already voted' } };
          }
          console.error('Error inserting vote in Supabase:', voteError);
          return { data: null, error: voteError };
        }
      } catch (err) {
        console.error('Database error in voteProblem:', err);
        return { data: null, error: err };
      }
    }

    try {
      const payload = { action: 'vote', problemId };
      if (sheetsApiKey) {
        payload.secret = sheetsApiKey;
      }
      const headers = { 'Content-Type': 'application/json' };
      if (sheetsApiKey) {
        headers['X-Prolve-Secret'] = sheetsApiKey;
      }
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to vote in sheets');
      const responseData = await res.json();
      if (responseData.status === 'error') throw new Error(responseData.message);

      sheetsCache = null;
      return { data: { success: true }, error: null };
    } catch (err) {
      console.error('Error voting in sheets:', err);
      return { data: null, error: err };
    }
  },

  async hasVoted(problemId, voterCookie) {
    if (isMock) return !!mockVotes[`${problemId}_${voterCookie}`];
    
    if (supabase) {
      if (!uuidRegex.test(problemId)) return false;
      try {
        const { data, error } = await supabase
          .from('votes')
          .select('id')
          .eq('problem_id', problemId)
          .eq('voter_cookie', voterCookie)
          .maybeSingle();
        
        if (error) {
          console.error('Error checking vote in Supabase:', error);
          return false;
        }
        return !!data;
      } catch (err) {
        console.error('Unexpected error checking vote in Supabase:', err);
        return false;
      }
    }
    return false;
  },

  async getStats() {
    const { data: problems } = await this.getProblems({ limit: 10000 });
    if (!problems) return { totalProblems: 0, totalVotes: 0, categories: 0 };

    const totalProblems = problems.length;
    const totalVotes = problems.reduce((s, p) => s + p.vote_count, 0);
    const categories = new Set(problems.map(p => p.category)).size;

    return { totalProblems, totalVotes, categories };
  },

  async getCategoryBreakdown() {
    const { data: problems } = await this.getProblems({ limit: 10000 });
    const breakdown = {};
    if (!problems) return breakdown;

    problems.forEach(p => {
      if (!breakdown[p.category]) breakdown[p.category] = { count: 0, votes: 0, issues: {} };
      breakdown[p.category].count++;
      breakdown[p.category].votes += p.vote_count;
      breakdown[p.category].issues[p.issue_type] = (breakdown[p.category].issues[p.issue_type] || 0) + 1;
    });
    return breakdown;
  },

  async updateProblemStatus(problemId, status) {
    if (isMock) {
      const p = mockProblems.find(x => x.id === problemId);
      if (p) p.status = status;
      return { error: null };
    }

    try {
      const payload = { action: 'update_status', problemId, status };
      if (sheetsApiKey) {
        payload.secret = sheetsApiKey;
      }
      const headers = { 'Content-Type': 'application/json' };
      if (sheetsApiKey) {
        headers['X-Prolve-Secret'] = sheetsApiKey;
      }
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update status in sheets');
      const responseData = await res.json();
      if (responseData.status === 'error') throw new Error(responseData.message);

      sheetsCache = null;
      return { error: null };
    } catch (err) {
      console.error('Error updating status in sheets:', err);
      return { error: err };
    }
  },

  async updateProblemsStatus(ids, status) {
    if (isMock) {
      ids.forEach(id => {
        const p = mockProblems.find(x => x.id === id);
        if (p) p.status = status;
      });
      return { error: null };
    }

    if (supabase) {
      try {
        const validUuids = ids.filter(id => uuidRegex.test(id));
        if (validUuids.length > 0) {
          const { error: pgError } = await supabase
            .from('problems')
            .update({ status })
            .in('id', validUuids);
          if (pgError) console.error('Error updating status in Supabase:', pgError);
        }
      } catch (err) {
        console.error('Unexpected error updating status in Supabase:', err);
      }
    }

    try {
      const promises = ids.map(async (id) => {
        const payload = { action: 'update_status', problemId: id, status };
        if (sheetsApiKey) {
          payload.secret = sheetsApiKey;
        }
        const headers = { 'Content-Type': 'application/json' };
        if (sheetsApiKey) {
          headers['X-Prolve-Secret'] = sheetsApiKey;
        }
        const res = await fetch(scriptUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`Failed to update status for ${id} in sheets`);
        const responseData = await res.json();
        if (responseData.status === 'error') throw new Error(responseData.message);
      });

      await Promise.all(promises);
      sheetsCache = null;
      return { error: null };
    } catch (err) {
      console.error('Error updating bulk status in sheets:', err);
      return { error: err };
    }
  },

  async clearProblems() {
    if (isMock) {
      mockProblems = [];
      mockVotes = {};
      return { error: null };
    }

    if (supabase) {
      try {
        const { error: pgError } = await supabase
          .from('problems')
          .delete()
          .neq('id', '00000000-0000-0000-0000-000000000000');
        if (pgError) console.error('Error clearing Supabase problems:', pgError);
      } catch (err) {
        console.error('Unexpected error clearing Supabase:', err);
      }
    }

    try {
      const payload = { action: 'clear' };
      if (sheetsApiKey) {
        payload.secret = sheetsApiKey;
      }
      const headers = { 'Content-Type': 'application/json' };
      if (sheetsApiKey) {
        headers['X-Prolve-Secret'] = sheetsApiKey;
      }
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to clear sheets');
      sheetsCache = null;
      return { error: null };
    } catch (err) {
      return { error: err };
    }
  },

  async deleteProblems(ids = []) {
    if (isMock) {
      const idSet = new Set(ids);
      mockProblems = mockProblems.filter(p => !idSet.has(p.id));
      return { error: null };
    }

    if (supabase) {
      try {
        const validUuids = ids.filter(id => uuidRegex.test(id));
        if (validUuids.length > 0) {
          const { error: pgError } = await supabase
            .from('problems')
            .delete()
            .in('id', validUuids);
          if (pgError) console.error('Error deleting from Supabase:', pgError);
        }
      } catch (err) {
        console.error('Unexpected error deleting from Supabase:', err);
      }
    }

    try {
      const payload = { action: 'delete', ids };
      if (sheetsApiKey) {
        payload.secret = sheetsApiKey;
      }
      const headers = { 'Content-Type': 'application/json' };
      if (sheetsApiKey) {
        headers['X-Prolve-Secret'] = sheetsApiKey;
      }
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to delete rows in sheets');
      sheetsCache = null;
      return { error: null };
    } catch (err) {
      return { error: err };
    }
  },

  async createFeedback(feedback) {
    if (isMock) {
      const entry = { id: String(Date.now()), ...feedback };
      mockFeedback.push(entry);
      return { data: entry, error: null };
    }

    try {
      const id = crypto.randomUUID();
      const payload = {
        type: 'feedback',
        id,
        feedback_type: feedback.type,
        message: feedback.message,
        screenshot: feedback.screenshot || '',
        page: feedback.page || '',
        user_agent: feedback.user_agent || '',
        created_at: new Date().toISOString()
      };

      if (sheetsApiKey) {
        payload.secret = sheetsApiKey;
      }
      const headers = { 'Content-Type': 'application/json' };
      if (sheetsApiKey) {
        headers['X-Prolve-Secret'] = sheetsApiKey;
      }

      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to create feedback in sheets');
      return { data: { ...feedback, id }, error: null };
    } catch (err) {
      console.error('Error submitting feedback to sheets:', err);
      return { data: null, error: err };
    }
  },

  async getFeedback() {
    if (isMock) return { data: [...mockFeedback].reverse(), error: null };

    try {
      let url = `${scriptUrl}?tab=feedback`;
      if (sheetsApiKey) {
        url += `&secret=${encodeURIComponent(sheetsApiKey)}`;
      }
      const headers = {};
      if (sheetsApiKey) {
        headers['X-Prolve-Secret'] = sheetsApiKey;
      }
      const res = await fetch(url, { headers, next: { revalidate: 0 } });
      if (!res.ok) throw new Error('Failed to fetch feedback logs');
      const data = await res.json();
      return { data: data.reverse(), error: null };
    } catch (err) {
      console.error('Error reading feedback from sheets:', err);
      return { data: null, error: err };
    }
  }
};
