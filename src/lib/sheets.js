

// Read script URL from environment
const scriptUrl = process.env.GOOGLE_SHEETS_SCRIPT_URL;
const isMock = !scriptUrl || scriptUrl.includes('placeholder') || scriptUrl === '';

const csvUrl = 'https://docs.google.com/spreadsheets/d/1GC_Z-TFGdTdyVIWJkUtziaYF3o1mc_ANNRznHpPF5GY/export?format=csv';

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
      const res = await fetch(csvUrl, { next: { revalidate: 0 } });
      if (!res.ok) throw new Error('Failed to fetch spreadsheet CSV');
      const text = await res.ok ? await res.text() : '';
      const lines = parseCSV(text);
      if (lines.length <= 1) return { data: [], error: null };

      const headers = lines[0];
      const headersMap = {};
      headers.forEach((h, idx) => {
        headersMap[h.trim()] = idx;
      });

      let results = lines.slice(1)
        .filter(row => row[headersMap['ID']])
        .map(row => {
          const date = row[headersMap['Date']] || '';
          const time = row[headersMap['Time']] || '';
          return {
            id: row[headersMap['ID']] || '',
            original_text: row[headersMap['Feedback']] || '',
            translated_text: row[headersMap['Translated Text']] || row[headersMap['Feedback']] || '',
            detected_language: row[headersMap['Language']] || 'en',
            category: row[headersMap['Category']] || '',
            issue_type: row[headersMap['Issue Type']] || '',
            suggested_title: row[headersMap['Suggested Title']] || '',
            severity: row[headersMap['Severity']] || '',
            sentiment: row[headersMap['Sentiment']] || '',
            confidence: Number(row[headersMap['Confidence']]) || 0,
            vote_count: Number(row[headersMap['Votes']]) || 0,
            status: row[headersMap['Status']] || 'open',
            user_edited: row[headersMap['User Edited']] === 'TRUE',
            city: row[headersMap['City']] || '',
            state: row[headersMap['State']] || '',
            major_outfit_source: row[headersMap['Major Outfit Source']] || '',
            created_at: date && time ? `${date}T${time}Z` : new Date().toISOString()
          };
        });

      if (category && category !== 'all') results = results.filter(p => p.category === category);
      if (sort === 'votes') results.sort((a, b) => b.vote_count - a.vote_count);
      else if (sort === 'newest') results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      return { data: results.slice(0, limit), error: null };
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

      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to append row to Sheets');
      const responseText = await res.text();
      const responseData = JSON.parse(responseText);
      if (responseData.status === 'error') throw new Error(responseData.message);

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

    try {
      const payload = { action: 'vote', problemId };
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to vote in sheets');
      const responseData = await res.json();
      if (responseData.status === 'error') throw new Error(responseData.message);

      return { data: { success: true }, error: null };
    } catch (err) {
      console.error('Error voting in sheets:', err);
      return { data: null, error: err };
    }
  },

  async hasVoted(problemId, voterCookie) {
    if (isMock) return !!mockVotes[`${problemId}_${voterCookie}`];
    return false; // Handled client-side via cookies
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
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to update status in sheets');
      const responseData = await res.json();
      if (responseData.status === 'error') throw new Error(responseData.message);

      return { error: null };
    } catch (err) {
      console.error('Error updating status in sheets:', err);
      return { error: err };
    }
  },

  async clearProblems() {
    if (isMock) {
      mockProblems = [];
      mockVotes = {};
      return { error: null };
    }

    try {
      const payload = { action: 'clear' };
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to clear sheets');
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

    try {
      const payload = { action: 'delete', ids };
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to delete rows in sheets');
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

      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
      const res = await fetch(`${scriptUrl}?tab=feedback`, { next: { revalidate: 0 } });
      if (!res.ok) throw new Error('Failed to fetch feedback logs');
      const data = await res.json();
      return { data: data.reverse(), error: null };
    } catch (err) {
      console.error('Error reading feedback from sheets:', err);
      return { data: null, error: err };
    }
  }
};
