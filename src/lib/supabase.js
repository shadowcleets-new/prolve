import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// If keys are not set, we use a mock client
const isMock = !supabaseUrl || supabaseUrl.includes('your-project');

let supabase = null;
if (!isMock) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

// ---- Mock Data Store (in-memory, for development without Supabase) ----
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
    id: '4', original_text: 'T-shirt ek baar wash karo toh shrink ho jaati hai, size hi change ho jaata',
    translated_text: 'T-shirt shrinks after one wash, the size completely changes',
    detected_language: 'hinglish', category: 'tshirts', issue_type: 'shrinkage',
    suggested_title: 'T-shirts shrink after first wash', severity: 'medium', sentiment: 'annoyed',
    confidence: 0.93, vote_count: 265, status: 'open', user_edited: false,
    major_outfit_source: 'Local Market',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: '5', original_text: 'Salwar kameez ki stitching 1 month mein khul jaati hai',
    translated_text: 'Stitching of salwar kameez comes apart within 1 month',
    detected_language: 'hinglish', category: 'salwar_kameez', issue_type: 'stitching',
    suggested_title: 'Poor stitching quality in Salwar Kameez', severity: 'high', sentiment: 'angry',
    confidence: 0.90, vote_count: 198, status: 'open', user_edited: false,
    major_outfit_source: 'FabIndia',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: '6', original_text: 'Innerwear ka elastic 2-3 wash mein loose ho jaata hai',
    translated_text: 'Innerwear elastic becomes loose after 2-3 washes',
    detected_language: 'hinglish', category: 'innerwear', issue_type: 'elastic',
    suggested_title: 'Quick elastic degradation in Innerwear', severity: 'medium', sentiment: 'frustrated',
    confidence: 0.88, vote_count: 176, status: 'open', user_edited: false,
    major_outfit_source: 'Jockey Store',
    created_at: new Date(Date.now() - 86400000 * 6).toISOString()
  },
];
let mockVotes = {};
let mockFeedback = [];

// ---- Database Service ----
export const db = {
  // Fetch all problems, with optional filters
  async getProblems({ category, sort = 'votes', limit = 50 } = {}, client = supabase) {
    if (isMock) {
      let results = [...mockProblems];
      if (category && category !== 'all') results = results.filter(p => p.category === category);
      if (sort === 'votes') results.sort((a, b) => b.vote_count - a.vote_count);
      else if (sort === 'newest') results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { data: results.slice(0, limit), error: null };
    }
    let query = client.from('problems').select('*').limit(limit);
    if (category && category !== 'all') query = query.eq('category', category);
    if (sort === 'votes') query = query.order('vote_count', { ascending: false });
    else query = query.order('created_at', { ascending: false });
    return await query;
  },

  // Create a new problem
  async createProblem(problem, client = supabase) {
    if (isMock) {
      const newProblem = { id: String(Date.now()), vote_count: 0, status: 'open', created_at: new Date().toISOString(), ...problem };
      mockProblems.unshift(newProblem);
      return { data: newProblem, error: null };
    }
    return await client.from('problems').insert(problem).select().single();
  },

  // Vote on a problem
  async voteProblem(problemId, voterCookie, client = supabase) {
    if (isMock) {
      const key = `${problemId}_${voterCookie}`;
      if (mockVotes[key]) return { data: null, error: { message: 'Already voted' } };
      mockVotes[key] = true;
      const problem = mockProblems.find(p => p.id === problemId);
      if (problem) problem.vote_count += 1;
      return { data: { vote_count: problem?.vote_count }, error: null };
    }
    const { error: voteError } = await client.from('votes').insert({ problem_id: problemId, voter_cookie: voterCookie });
    if (voteError) return { data: null, error: voteError };
    const { data, error } = await client.rpc('increment_vote', { problem_id: problemId });
    return { data, error };
  },

  // Check if already voted
  async hasVoted(problemId, voterCookie, client = supabase) {
    if (isMock) return !!mockVotes[`${problemId}_${voterCookie}`];
    const { data } = await client.from('votes').select('id').eq('problem_id', problemId).eq('voter_cookie', voterCookie).single();
    return !!data;
  },

  // Get aggregate stats
  async getStats(client = supabase) {
    if (isMock) {
      const totalProblems = mockProblems.length;
      const totalVotes = mockProblems.reduce((s, p) => s + p.vote_count, 0);
      const categories = new Set(mockProblems.map(p => p.category)).size;
      return { totalProblems, totalVotes, categories };
    }
    const { count: totalProblems } = await client.from('problems').select('*', { count: 'exact', head: true });
    const { data: voteData } = await client.from('problems').select('vote_count');
    const totalVotes = voteData?.reduce((s, p) => s + p.vote_count, 0) || 0;
    const { data: catData } = await client.from('problems').select('category');
    const categories = new Set(catData?.map(p => p.category)).size;
    return { totalProblems: totalProblems || 0, totalVotes, categories };
  },

  // Get category breakdown for dashboard
  async getCategoryBreakdown(client = supabase) {
    if (isMock) {
      const breakdown = {};
      mockProblems.forEach(p => {
        if (!breakdown[p.category]) breakdown[p.category] = { count: 0, votes: 0, issues: {} };
        breakdown[p.category].count++;
        breakdown[p.category].votes += p.vote_count;
        breakdown[p.category].issues[p.issue_type] = (breakdown[p.category].issues[p.issue_type] || 0) + 1;
      });
      return breakdown;
    }
    const { data } = await client.from('problems').select('category, issue_type, vote_count, severity');
    const breakdown = {};
    data?.forEach(p => {
      if (!breakdown[p.category]) breakdown[p.category] = { count: 0, votes: 0, issues: {} };
      breakdown[p.category].count++;
      breakdown[p.category].votes += p.vote_count;
      breakdown[p.category].issues[p.issue_type] = (breakdown[p.category].issues[p.issue_type] || 0) + 1;
    });
    return breakdown;
  },

  // Update problem status (admin)
  async updateProblemStatus(problemId, status, client = supabase) {
    if (isMock) {
      const p = mockProblems.find(x => x.id === problemId);
      if (p) p.status = status;
      return { error: null };
    }
    return await client.from('problems').update({ status }).eq('id', problemId);
  },

  // Clear all problems (admin)
  async clearProblems(client = supabase) {
    if (isMock) {
      mockProblems = [];
      mockVotes = {};
      return { error: null };
    }
    return await client.from('problems').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  },

  // Delete specific problems by ID array (admin) — single or bulk
  async deleteProblems(ids = [], client = supabase) {
    if (!ids || ids.length === 0) return { error: { message: 'No IDs provided' } };
    if (isMock) {
      const idSet = new Set(ids);
      // Also evict votes for deleted problems
      Object.keys(mockVotes).forEach(k => {
        const problemId = k.split('_')[0];
        if (idSet.has(problemId)) delete mockVotes[k];
      });
      mockProblems = mockProblems.filter(p => !idSet.has(p.id));
      return { error: null };
    }
    return await client.from('problems').delete().in('id', ids);
  },

  // Create a feedback entry
  async createFeedback(feedback, client = supabase) {
    if (isMock) {
      const entry = { id: String(Date.now()), ...feedback };
      mockFeedback.push(entry);
      return { data: entry, error: null };
    }
    return await client.from('feedback').insert(feedback).select().single();
  },

  // Get all feedback (admin)
  async getFeedback(client = supabase) {
    if (isMock) {
      return { data: [...mockFeedback].reverse(), error: null };
    }
    return await client.from('feedback').select('*').order('created_at', { ascending: false });
  },
};
