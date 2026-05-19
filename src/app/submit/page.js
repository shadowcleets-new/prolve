'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORY_LIST, CATEGORIES } from '@/lib/categories';
import styles from './page.module.css';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

const PLACEHOLDERS = [
  "Yaar kurti mein pockets hi nahi hote...",
  "Jeans ka fabric 2 months mein fade ho gaya...",
  "Activewear mein proper support nahi milta...",
  "T-shirt ek wash mein shrink ho gayi...",
  "Salwar kameez ki stitching 1 month mein khuli...",
  "Innerwear ka elastic itna jaldi loose ho jaata hai...",
];

export default function SubmitPage() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [majorOutfitSource, setMajorOutfitSource] = useState('');
  const [step, setStep] = useState('input'); // input | confirm | success
  const [classification, setClassification] = useState(null);
  const [error, setError] = useState('');

  const placeholder = PLACEHOLDERS[Math.floor(Date.now() / 10000) % PLACEHOLDERS.length];

  async function handleSubmit(e) {
    e.preventDefault();
    if (text.trim().length < 5) { setError('Please describe the problem in at least 5 characters.'); return; }
    if (!city.trim() || !state.trim()) { setError('Please provide your City and State.'); return; }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() })
      });
      const data = await res.json();
      if (data.error === 'not_apparel') { setError("This doesn't seem to be about clothing. Please describe an apparel problem."); setLoading(false); return; }
      if (data.error) { setError(data.message || 'Something went wrong.'); setLoading(false); return; }

      // If user selected a category, override AI
      if (selectedCategory) data.category = selectedCategory;
      setClassification(data);
      setStep('confirm');
    } catch (err) {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  }

  async function handleConfirm() {
    setLoading(true);
    try {
      const res = await fetch('/api/problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original_text: text.trim(),
          translated_text: classification.translatedText,
          detected_language: classification.detectedLanguage,
          category: classification.category,
          issue_type: classification.issueType,
          suggested_title: classification.suggestedTitle,
          severity: classification.severity,
          sentiment: classification.sentiment,
          confidence: classification.confidence,
          user_edited: false,
          city: city.trim(),
          state: state.trim(),
          major_outfit_source: majorOutfitSource.trim(),
        })
      });
      if (res.ok) setStep('success');
      else setError('Failed to submit. Please try again.');
    } catch (err) {
      setError('Network error. Please try again.');
    }
    setLoading(false);
  }

  function handleEdit(field, value) {
    setClassification(prev => ({ ...prev, [field]: value }));
  }

  if (step === 'success') {
    return (
      <>
        <main className={styles.page}>
          <div className={`container ${styles.successContainer}`}>
            <div className={`surface-card ${styles.successCard}`}>
              <span className={styles.successIcon} style={{ color: 'var(--color-accent)' }}>●</span>
              <h2>Signal Captured</h2>
              <p>Your feedback has been integrated into the intelligence network — {classification?.suggestedTitle}.</p>
              <div className={styles.successActions}>
                <Button onClick={() => { setStep('input'); setText(''); setClassification(null); }}>Transmit Another Signal</Button>
                <Button variant="ghost" onClick={() => router.push('/feed')}>View Network →</Button>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (step === 'confirm' && classification) {
    const catData = CATEGORIES[classification.category];
    return (
      <>
        <main className={styles.page}>
          <div className={`container ${styles.confirmContainer}`}>
            <h2 className={styles.confirmTitle}>Data Verification</h2>
            <p className={styles.confirmSubtitle}>Review our AI extraction parameters. Modify any inaccuracies.</p>

            <div className={`surface-card ${styles.confirmCard}`}>
              <div className={styles.confirmField}>
                <label>Raw Input</label>
                <p className={styles.originalText}>{text}</p>
              </div>

              {classification.detectedLanguage !== 'english' && (
                <div className={styles.confirmField}>
                  <label>Normalized Output (English)</label>
                  <p>{classification.translatedText}</p>
                </div>
              )}

              <div className={styles.confirmField}>
                <label>Source Language</label>
                <span className="badge badge-accent">{classification.detectedLanguage}</span>
              </div>

              <div className={styles.confirmField}>
                <label htmlFor="confirm-category">Primary Cluster</label>
                <select
                  id="confirm-category"
                  className={styles.editSelect}
                  value={classification.category}
                  onChange={e => handleEdit('category', e.target.value)}
                >
                  {CATEGORY_LIST.map(c => (
                    <option key={c.id} value={c.id}>{c.marker} {c.label}</option>
                  ))}
                </select>
              </div>

              <div className={styles.confirmField}>
                <label htmlFor="confirm-issue-type">Defect Classification</label>
                <select
                  id="confirm-issue-type"
                  className={styles.editSelect}
                  value={classification.issueType}
                  onChange={e => handleEdit('issueType', e.target.value)}
                >
                  {catData && Object.entries(catData.issues).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              <div className={styles.confirmField}>
                <label htmlFor="confirm-title">Signal Summary</label>
                <input
                  id="confirm-title"
                  className={styles.editInput}
                  value={classification.suggestedTitle}
                  onChange={e => handleEdit('suggestedTitle', e.target.value)}
                />
              </div>

              <div className={styles.confirmField}>
                <label id="severity-label">Severity Level</label>
                <div className={styles.severityPicks} role="group" aria-labelledby="severity-label">
                  {['low', 'medium', 'high'].map(s => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={classification.severity === s}
                      className={`${styles.severityBtn} ${classification.severity === s ? styles[`severity_${s}`] : ''}`}
                      onClick={() => handleEdit('severity', s)}
                    >{s.charAt(0).toUpperCase() + s.slice(1)}</button>
                  ))}
                </div>
              </div>

              <div className={styles.confirmField}>
                <label id="confidence-label">Extraction Confidence</label>
                <div 
                  className={styles.confidenceBar}
                  role="progressbar"
                  aria-labelledby="confidence-label"
                  aria-valuenow={Math.round(classification.confidence * 100)}
                  aria-valuemin="0"
                  aria-valuemax="100"
                >
                  <div className={styles.confidenceFill} style={{ width: `${(classification.confidence * 100)}%` }} />
                  <span>{Math.round(classification.confidence * 100)}%</span>
                </div>
              </div>
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <div className={styles.confirmActions}>
              <Button onClick={handleConfirm} size="lg" className="w-full sm:w-auto" disabled={loading}>
                {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</> : 'Confirm Signal Data'}
              </Button>
              <Button variant="ghost" onClick={() => setStep('input')}>← Re-enter Data</Button>
            </div>
          </div>
        </main>
      </>
    );
  }

  // Input step
  return (
    <>
      <main className={styles.page}>
        <div className={`container ${styles.inputContainer}`}>
          <h1 className={`animate-fade-in ${styles.title}`}>
            What apparel defect did you encounter?
          </h1>
          <p className={`animate-fade-in delay-1 ${styles.subtitle}`}>
            Input your feedback in any language. Our NLP engine will process and categorize the signal.
          </p>

          <form onSubmit={handleSubmit} className={`animate-fade-in delay-2 ${styles.form}`}>
            <div className={styles.textareaWrap}>
              <label htmlFor="defect-description" className="sr-only">Describe your apparel defect</label>
              <Textarea
                id="defect-description"
                placeholder={placeholder}
                value={text}
                onChange={e => setText(e.target.value)}
                maxLength={2000}
                rows={5}
                autoFocus
              />
              <span className={styles.charCount}>{text.length}/2000</span>
            </div>

            <div className={styles.locationWrap} style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <div className="flex-1 space-y-2">
                <label htmlFor="city" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">City (Required)</label>
                <Input id="city" type="text" placeholder="e.g. Mumbai" value={city} onChange={e => setCity(e.target.value)} required />
              </div>
              <div className="flex-1 space-y-2">
                <label htmlFor="state" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">State (Required)</label>
                <Input id="state" type="text" placeholder="e.g. Maharashtra" value={state} onChange={e => setState(e.target.value)} required />
              </div>
            </div>

            <div className={styles.field} style={{ marginTop: '1rem' }}>
              <div className="space-y-2">
                <label htmlFor="outfit-source" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Where do you majorly buy your outfits?</label>
                <Input 
                  id="outfit-source"
                  type="text" 
                  placeholder="e.g. Zara, local market, Myntra" 
                  value={majorOutfitSource} 
                  onChange={e => setMajorOutfitSource(e.target.value)} 
                />
              </div>
            </div>

            <div className={styles.categoryPicks}>
              <span id="category-override-label" className={styles.categoryPickLabel}>Manual Override (optional):</span>
              <div className={styles.categoryChips} role="group" aria-labelledby="category-override-label">
                {CATEGORY_LIST.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={selectedCategory === cat.id}
                    className={`chip ${selectedCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(selectedCategory === cat.id ? '' : cat.id)}
                  >
                    <span style={{ color: cat.color }}>{cat.marker}</span> {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <Button type="submit" size="lg" disabled={loading || text.trim().length < 5} className="w-full mt-4">
              {loading ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
              ) : (
                'Analyze Signal'
              )}
            </Button>
          </form>
        </div>
      </main>
    </>
  );
}
