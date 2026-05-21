'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORY_LIST, CATEGORIES } from '@/lib/categories';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, CheckCircle2, AlertCircle, ArrowRight, CornerDownRight } from "lucide-react";

const PLACEHOLDERS = [
  "Yaar kurti mein pockets hi nahi hote, phone rakhne ki jagah nahi hai...",
  "Jeans ka color 2 washes mein hi poora fade ho gaya...",
  "Activewear fabric doesn't support running, elastic roll down ho jata hai...",
  "T-shirt washed once on cold and it shrank a full size...",
  "Salwar suit ki side stitching within two weeks khul gayi...",
  "Lingerie strap elastic loses tension after a couple of machine washes...",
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
  const [placeholder, setPlaceholder] = useState('');

  useEffect(() => {
    // Select placeholder on mount
    setPlaceholder(PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)]);
  }, [step]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (text.trim().length < 5) { 
      setError('Please describe the defect in at least 5 characters.'); 
      return; 
    }
    if (!city.trim() || !state.trim()) { 
      setError('Please specify both City and State.'); 
      return; 
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() })
      });
      const data = await res.json();
      if (data.error === 'not_apparel') { 
        setError("Input validation failed: This doesn't seem to be a description of an apparel defect. Please check your text."); 
        setLoading(false); 
        return; 
      }
      if (data.error) { 
        setError(data.message || 'Classification pipeline error.'); 
        setLoading(false); 
        return; 
      }

      // If user selected a category manually, override AI recommendation
      if (selectedCategory) data.category = selectedCategory;
      setClassification(data);
      setStep('confirm');
    } catch (err) {
      setError('Network communication failed. Please check connection and try again.');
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
          user_edited: true,
          city: city.trim(),
          state: state.trim(),
          major_outfit_source: majorOutfitSource.trim(),
        })
      });
      if (res.ok) {
        setStep('success');
      } else {
        setError('Ingestion pipeline failed to save. Please try again.');
      }
    } catch (err) {
      setError('Database submission failed. Check network integrity.');
    }
    setLoading(false);
  }

  function handleEdit(field, value) {
    setClassification(prev => ({ ...prev, [field]: value }));
  }

  const stepsInfo = [
    { id: 'input', label: '1. Ingestion' },
    { id: 'confirm', label: '2. Verification' },
    { id: 'success', label: '3. Integration' }
  ];

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container max-w-2xl px-4 mx-auto space-y-8">
        
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between border-b border-border/40 pb-6 text-xs font-mono">
          {stepsInfo.map((s, idx) => {
            const isCurrent = step === s.id;
            const isCompleted = 
              (step === 'confirm' && s.id === 'input') || 
              (step === 'success' && (s.id === 'input' || s.id === 'confirm'));
            
            return (
              <div key={s.id} className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                  isCurrent 
                    ? 'bg-foreground text-background' 
                    : isCompleted
                    ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {s.label}
                </span>
                {idx < 2 && <span className="text-muted-foreground/45">→</span>}
              </div>
            );
          })}
        </div>

        {/* Step 3: Success View */}
        {step === 'success' && (
          <div className="border border-border/60 bg-card rounded p-8 text-center space-y-6">
            <div className="flex justify-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-foreground">Defect Signal Integrated</h2>
              <p className="text-muted-foreground text-sm max-w-md mx-auto">
                The defect has been successfully parsed and injected into the database cluster: 
                <span className="block font-medium text-foreground mt-2">"{classification?.suggestedTitle}"</span>
              </p>
            </div>

            <div className="border-t border-border/40 pt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                onClick={() => { 
                  setStep('input'); 
                  setText(''); 
                  setClassification(null); 
                  setSelectedCategory('');
                }}
                className="font-medium text-xs rounded shadow-none"
              >
                Transmit Another Signal
              </Button>
              <Button 
                variant="outline" 
                onClick={() => router.push('/feed')}
                className="font-medium text-xs rounded shadow-none"
              >
                Access Signal Feed
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Verification View */}
        {step === 'confirm' && classification && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h1 className="text-xl font-semibold text-foreground">Verify Extraction Parameters</h1>
              <p className="text-muted-foreground text-xs">
                Our NLP parser has structured your complaint. Please verify and refine parameters prior to commit.
              </p>
            </div>

            <div className="border border-border/60 bg-card rounded p-6 space-y-5">
              
              {/* Raw Input */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Raw Input Ingestion</span>
                <div className="p-3 bg-muted/40 border border-border/40 rounded text-xs text-muted-foreground leading-relaxed italic">
                  "{text}"
                </div>
              </div>

              {/* Translation (if applicable) */}
              {classification.detectedLanguage !== 'english' && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    NLP Translation Output ({classification.detectedLanguage})
                  </span>
                  <div className="p-3 bg-muted/40 border border-border/40 rounded text-xs text-foreground leading-relaxed">
                    {classification.translatedText}
                  </div>
                </div>
              )}

              {/* Category selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="confirm-category" className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Product Cluster</label>
                  <div className="relative">
                    <select
                      id="confirm-category"
                      value={classification.category}
                      onChange={e => handleEdit('category', e.target.value)}
                      className="w-full appearance-none bg-card border border-border/60 px-3 py-2 pr-8 rounded text-xs font-medium text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      {CATEGORY_LIST.map(c => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                    <CornerDownRight className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* Issue Type selector */}
                <div className="space-y-1.5">
                  <label htmlFor="confirm-issue-type" className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Defect Vector</label>
                  <div className="relative">
                    <select
                      id="confirm-issue-type"
                      value={classification.issueType}
                      onChange={e => handleEdit('issueType', e.target.value)}
                      className="w-full appearance-none bg-card border border-border/60 px-3 py-2 pr-8 rounded text-xs font-medium text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      {CATEGORIES[classification.category] && 
                        Object.entries(CATEGORIES[classification.category].issues).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))
                      }
                    </select>
                    <CornerDownRight className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Title input */}
              <div className="space-y-1.5">
                <label htmlFor="confirm-title" className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Signal Title</label>
                <Input
                  id="confirm-title"
                  value={classification.suggestedTitle}
                  onChange={e => handleEdit('suggestedTitle', e.target.value)}
                  className="text-xs bg-card border-border/60 focus:ring-1 focus:ring-ring rounded"
                />
              </div>

              {/* Severity & Confidence */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block">Severity Score</span>
                  <div className="flex gap-2">
                    {['low', 'medium', 'high'].map(s => {
                      const isActive = classification.severity === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleEdit('severity', s)}
                          className={`flex-1 py-1 rounded text-xs font-semibold uppercase tracking-wider border transition-all ${
                            isActive
                              ? s === 'high'
                                ? 'bg-destructive/15 text-destructive border-destructive/30'
                                : s === 'medium'
                                ? 'bg-amber-500/15 text-amber-600 border-amber-500/30'
                                : 'bg-blue-500/15 text-blue-600 border-blue-500/30'
                              : 'bg-card text-muted-foreground border-border/60 hover:text-foreground'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block">Extraction Confidence</span>
                  <div className="flex items-center gap-3 h-8">
                    <div className="flex-1 bg-muted border border-border/40 rounded-full h-3 overflow-hidden relative">
                      <div 
                        className="bg-foreground h-full rounded-full transition-all duration-300"
                        style={{ width: `${classification.confidence * 100}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-foreground">
                      {Math.round(classification.confidence * 100)}%
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {error && (
              <div className="border border-destructive/20 bg-destructive/10 text-destructive text-xs p-3 rounded flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleConfirm} 
                disabled={loading}
                className="flex-1 font-medium text-xs rounded shadow-none"
              >
                {loading ? (
                  <><Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> Ingesting...</>
                ) : (
                  'Confirm & Ingest Signal'
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setStep('input')}
                className="font-medium text-xs rounded shadow-none"
              >
                ← Back to Ingestion
              </Button>
            </div>
          </div>
        )}

        {/* Step 1: Input Ingestion View */}
        {step === 'input' && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1">
              <h1 className="text-xl font-semibold text-foreground">Log Quality Failure Report</h1>
              <p className="text-muted-foreground text-xs">
                Your report will be processed, translated, and structured by our LLM pipeline. Zero tracking cookies or login parameters are set.
              </p>
            </div>

            {/* Description textarea */}
            <div className="space-y-1.5">
              <label htmlFor="defect-description" className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                Defect Vector Description (Required)
              </label>
              <div className="relative">
                <Textarea
                  id="defect-description"
                  placeholder={placeholder}
                  value={text}
                  onChange={e => setText(e.target.value)}
                  maxLength={2000}
                  rows={6}
                  className="bg-card border-border/60 focus:ring-1 focus:ring-ring rounded text-xs p-3 leading-relaxed"
                  required
                />
                <span className="absolute bottom-2.5 right-3 text-[10px] font-mono text-muted-foreground/60">
                  {text.length}/2000
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground block leading-normal">
                Speak or write in any conversational format. Mixing dialects (Hinglish, Hindi, Bengali) is fully supported.
              </span>
            </div>

            {/* Geography Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="city" className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">City (Required)</label>
                <Input 
                  id="city" 
                  type="text" 
                  placeholder="e.g. Mumbai" 
                  value={city} 
                  onChange={e => setCity(e.target.value)} 
                  className="text-xs bg-card border-border/60 focus:ring-1 focus:ring-ring rounded"
                  required 
                />
              </div>
              
              <div className="space-y-1.5">
                <label htmlFor="state" className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">State (Required)</label>
                <Input 
                  id="state" 
                  type="text" 
                  placeholder="e.g. Maharashtra" 
                  value={state} 
                  onChange={e => setState(e.target.value)} 
                  className="text-xs bg-card border-border/60 focus:ring-1 focus:ring-ring rounded"
                  required 
                />
              </div>
            </div>

            {/* Source Outfit */}
            <div className="space-y-1.5">
              <label htmlFor="outfit-source" className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Brand or Source Outlet (Optional)</label>
              <Input 
                id="outfit-source"
                type="text" 
                placeholder="e.g. Zara, H&M, local boutique, Myntra" 
                value={majorOutfitSource} 
                onChange={e => setMajorOutfitSource(e.target.value)} 
                className="text-xs bg-card border-border/60 focus:ring-1 focus:ring-ring rounded"
              />
              <span className="text-[10px] text-muted-foreground block">
                Helps pinpoint brand QA pipelines. Leave blank for general local market complaints.
              </span>
            </div>

            {/* Manual Override Category selector */}
            <div className="space-y-2 pt-2">
              <label id="category-override-label" className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider block">
                Category Manual Guide (Optional)
              </label>
              <div className="flex flex-wrap gap-2" role="group" aria-labelledby="category-override-label">
                {CATEGORY_LIST.map(cat => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(isSelected ? '' : cat.id)}
                      className={`px-2.5 py-1 text-xs rounded border transition-all ${
                        isSelected 
                          ? 'bg-foreground text-background border-foreground font-medium' 
                          : 'bg-card text-muted-foreground border-border/60 hover:text-foreground'
                      }`}
                    >
                      <span className="mr-1" style={{ color: isSelected ? 'inherit' : cat.color }}>●</span>
                      {cat.label}
                    </button>
                  );
                })}
              </div>
              <span className="text-[10px] text-muted-foreground block">
                Provides a hint to the NLP parser to steer classification.
              </span>
            </div>

            {error && (
              <div className="border border-destructive/20 bg-destructive/10 text-destructive text-xs p-3 rounded flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <Button 
              type="submit" 
              disabled={loading || text.trim().length < 5} 
              className="w-full font-medium text-xs rounded shadow-none py-5"
            >
              {loading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing Input...</>
              ) : (
                'Ingest & Analyze Signal'
              )}
            </Button>
          </form>
        )}

      </div>
    </div>
  );
}
