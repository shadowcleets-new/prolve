'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CATEGORY_LIST, CATEGORIES } from '@/lib/categories';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Loader2, 
  CheckCircle2, 
  Check,
  AlertCircle, 
  ArrowRight, 
  ArrowLeft,
  ShieldCheck, 
  Sparkles, 
  MapPin, 
  ShoppingBag,
  Info
} from "lucide-react";

const PLACEHOLDERS = [
  "Yaar kurti mein pockets hi nahi hote, phone rakhne ki jagah nahi hai...",
  "Jeans ka color 2 washes mein hi poora fade ho gaya...",
  "Activewear fabric doesn't support running, elastic roll down ho jata hai...",
  "T-shirt washed once on cold and it shrank a full size...",
  "Salwar suit ki side stitching within two weeks khul gayi...",
  "Lingerie strap elastic loses tension after a couple of machine washes...",
];

const POCKET_PLACEHOLDERS = [
  "Bought a beautiful dress but there are no pockets at all. Where do I keep my car keys or phone?",
  "The pockets on these new jeans are barely two inches deep. My phone slips out every time I sit down...",
  "Why do women's blazers have fake pocket flaps stitched shut with absolutely nothing underneath?"
];

const SIZING_PLACEHOLDERS = [
  "I am a Size M in one brand and a Size XL in another. It makes online shopping a complete guessing game...",
  "The pants fit my hips perfectly but there is a massive three-inch gap at the waistband in the back.",
  "Bought three shirts of the same size and brand, but all three fit completely differently."
];

const TRANSPARENCY_PLACEHOLDERS = [
  "This white button-down shirt is so transparent you can see my bra color through it. Why can't we get solid cotton?",
  "These gym leggings look great in the mirror, but the fabric stretches thin and is see-through during squats...",
  "The fabric of this western top is paper-thin and requires buying a separate inner camisole just to wear it."
];

const QUALITY_PLACEHOLDERS = [
  "The side seams on my new tunic started unravelling after the very first gentle machine wash...",
  "The fabric started pilling after two wear sessions, making the top look worn out and cheap.",
  "Washed this t-shirt once according to the care label, and it shrank a full size and went out of shape."
];

function SubmitFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const issueParam = searchParams.get('issue');

  const [text, setText] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [majorOutfitSource, setMajorOutfitSource] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  const [step, setStep] = useState('description'); // description | details | verify | success
  const [loading, setLoading] = useState(false);
  const [classification, setClassification] = useState(null);
  const [classifications, setClassifications] = useState([]);
  const [currentClassificationIndex, setCurrentClassificationIndex] = useState(0);
  const [error, setError] = useState('');
  const [placeholder, setPlaceholder] = useState('');

  // Autocomplete and one-click submit states
  const [brandFocused, setBrandFocused] = useState(false);
  const [autoSubmit, setAutoSubmit] = useState(true);

  // Typewriter placeholder carousel logic
  const [activePlaceholders, setActivePlaceholders] = useState(PLACEHOLDERS);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [recognition, setRecognition] = useState(null);

  // Debounced categorization states
  const [liveClassification, setLiveClassification] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    let list = PLACEHOLDERS;
    if (issueParam === 'pockets') list = POCKET_PLACEHOLDERS;
    else if (issueParam === 'sizing') list = SIZING_PLACEHOLDERS;
    else if (issueParam === 'transparency') list = TRANSPARENCY_PLACEHOLDERS;
    else if (issueParam === 'fabric') list = QUALITY_PLACEHOLDERS;

    setActivePlaceholders(list);
    setPlaceholderIndex(0);
  }, [issueParam]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex(prev => (prev + 1) % activePlaceholders.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [activePlaceholders]);

  useEffect(() => {
    async function fetchGeo() {
      try {
        const res = await fetch('/api/geo');
        if (res.ok) {
          const data = await res.json();
          if (data.city) setCity(data.city);
          if (data.state) setState(data.state);
        }
      } catch (err) {
        console.error('Failed to fetch geolocation:', err);
      }
    }
    fetchGeo();
  }, []);

  // Web Speech API Initialization
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = 'hi-IN'; // Default to hi-IN which handles bilingual English/Hinglish/Hindi inputs flawlessly

        rec.onresult = (event) => {
          const transcript = event.results[event.results.length - 1][0].transcript;
          setText(prev => {
            const separator = prev.trim() === '' ? '' : ' ';
            return prev + separator + transcript;
          });
        };

        rec.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          setIsRecording(false);
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        setRecognition(rec);
      }
    }
  }, []);

  const toggleRecording = () => {
    if (!recognition) return;
    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      try {
        recognition.start();
        setIsRecording(true);
        setError('');
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  // Debounced real-time background classification
  useEffect(() => {
    const trimmedText = text.trim();
    if (trimmedText.length < 15) {
      setLiveClassification(null);
      return;
    }

    if (liveClassification && liveClassification.text === trimmedText) {
      return;
    }

    const timer = setTimeout(async () => {
      setIsAnalyzing(true);
      try {
        const res = await fetch('/api/classify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmedText })
        });
        if (res.ok) {
          const data = await res.json();
          if (!data.error && data.problems && data.problems.length > 0) {
            setLiveClassification({ ...data.problems[0], allProblems: data.problems, text: trimmedText });
          } else if (data.error === 'not_apparel') {
            setLiveClassification({ error: 'not_apparel', text: trimmedText });
          }
        }
      } catch (err) {
        console.error('Live classification error:', err);
      } finally {
        setIsAnalyzing(false);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [text, liveClassification]);

  const POPULAR_BRANDS = ['Zara', 'H&M', 'Myntra', 'Ajio', 'Westside', 'Max Fashion', 'Pantaloons', 'Lifestyle', 'Zudio', 'Marks & Spencer', 'Uniqlo', 'FabIndia', 'Biba', 'W for Woman'];
  const filteredBrands = majorOutfitSource.trim() === ''
    ? POPULAR_BRANDS
    : POPULAR_BRANDS.filter(b => b.toLowerCase().includes(majorOutfitSource.toLowerCase()));

  async function handleAnalyzeDescription(e) {
    if (e) e.preventDefault();
    const trimmedText = text.trim();
    if (trimmedText.length < 5) { 
      setError('Please describe your frustration in at least 5 characters.'); 
      return; 
    }
    setError('');

    // Instant transition if background classification matches the input
    if (liveClassification && liveClassification.text === trimmedText) {
      if (liveClassification.error === 'not_apparel') {
        setError("We couldn't identify this as an apparel frustration. Could you please double check your description or share more specific details?");
        return;
      }
      setClassification(liveClassification);
      setClassifications(liveClassification.allProblems || [liveClassification]);
      setCurrentClassificationIndex(0);
      setStep('details');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmedText })
      });
      const data = await res.json();
      
      if (data.error === 'not_apparel') { 
        setError("We couldn't identify this as an apparel frustration. Could you please double check your description or share more specific details?"); 
        setLoading(false); 
        return; 
      }
      if (data.error) { 
        setError(data.message || 'We encountered an issue analyzing your input. Please try again.'); 
        setLoading(false); 
        return; 
      }

      const firstProb = data.problems?.[0] || data;
      const allProbs = data.problems || [data];

      setClassification(firstProb);
      setClassifications(allProbs);
      setCurrentClassificationIndex(0);
      setLiveClassification({ ...firstProb, allProblems: allProbs, text: trimmedText });
      setStep('details');
    } catch (err) {
      setError('Connection lost. Please check your network and try again.');
    }
    setLoading(false);
  }

  async function handleGoToVerify(e) {
    e.preventDefault();
    if (!city.trim() || !state.trim()) {
      setError('City and State are required so we can track regional apparel trends.');
      return;
    }
    setError('');
    
    let updatedClassifications = [...classifications];
    if (selectedCategory && classification) {
      const updated = {
        ...classification,
        category: selectedCategory,
        issueType: CATEGORIES[selectedCategory]?.issues[classification.issueType] 
          ? classification.issueType 
          : Object.keys(CATEGORIES[selectedCategory].issues)[0]
      };
      setClassification(updated);
      updatedClassifications[currentClassificationIndex] = updated;
      setClassifications(updatedClassifications);
    }
    
    if (autoSubmit && updatedClassifications.length > 0 && updatedClassifications.every(c => c.confidence >= 0.8)) {
      setLoading(true);
      setError('');
      const previousStep = step;
      setStep('success');

      try {
        const promises = updatedClassifications.map(item => {
          return fetch('/api/problems', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              original_text: text.trim(),
              translated_text: item.translatedText,
              detected_language: item.detectedLanguage,
              category: item.category,
              issue_type: item.issueType,
              suggested_title: item.suggestedTitle,
              severity: item.severity,
              sentiment: item.sentiment,
              confidence: item.confidence,
              user_edited: false,
              city: city.trim(),
              state: state.trim(),
              major_outfit_source: majorOutfitSource.trim(),
            })
          });
        });
        const responses = await Promise.all(promises);
        const allOk = responses.every(res => res.ok);
        if (!allOk) {
          setStep(previousStep);
          setError('Failed to record some submissions. Please try again.');
        }
      } catch (err) {
        setStep(previousStep);
        setError('Database submission failed. Check your connection.');
      } finally {
        setLoading(false);
      }
    } else {
      setStep('verify');
    }
  }

  async function handleFinalSubmit() {
    setLoading(true);
    setError('');
    const previousStep = step;
    setStep('success');

    try {
      const promises = classifications.map(item => {
        return fetch('/api/problems', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            original_text: text.trim(),
            translated_text: item.translatedText,
            detected_language: item.detectedLanguage,
            category: item.category,
            issue_type: item.issueType,
            suggested_title: item.suggestedTitle,
            severity: item.severity,
            sentiment: item.sentiment,
            confidence: item.confidence,
            user_edited: true,
            city: city.trim(),
            state: state.trim(),
            major_outfit_source: majorOutfitSource.trim(),
          })
        });
      });
      const responses = await Promise.all(promises);
      const allOk = responses.every(res => res.ok);
      if (!allOk) {
        setStep(previousStep);
        setError('Failed to record some submissions. Please try again.');
      }
    } catch (err) {
      setStep(previousStep);
      setError('Database submission failed. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  function handleEditClassification(field, value) {
    setClassification(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'category') {
        const issues = CATEGORIES[value]?.issues || {};
        if (!issues[prev.issueType]) {
          updated.issueType = Object.keys(issues)[0] || 'other';
        }
      }
      setClassifications(arr => {
        const copy = [...arr];
        copy[currentClassificationIndex] = updated;
        return copy;
      });
      return updated;
    });
  }

  const stepsInfo = [
    { id: 'description', label: 'Your Frustration', shortLabel: 'Frustration' },
    { id: 'details', label: 'Item Origin', shortLabel: 'Origin' },
    { id: 'verify', label: 'Review Classification', shortLabel: 'Review' }
  ];

  return (
    <div className="max-w-2xl w-full px-6 mx-auto space-y-8">
      
      {/* Calm Step Indicator */}
      {step !== 'success' && (
        <div className="relative px-1 pb-6 border-b border-border/40">
          {/* Stepper Container */}
          <div className="relative flex justify-between items-center w-full">
            {/* Background Line (Track) */}
            <div className="absolute top-[18px] left-[16.6%] right-[16.6%] h-[2px] bg-muted z-0 rounded-full" />
            
            {/* Foreground Progress Line */}
            <div 
              className="absolute top-[18px] left-[16.6%] h-[2px] bg-primary z-0 rounded-full transition-all duration-500 ease-out"
              style={{
                width: step === 'description' ? '0%' : step === 'details' ? '50%' : '100%'
              }}
            />

            {/* Step Nodes */}
            {stepsInfo.map((s, idx) => {
              const isCurrent = step === s.id;
              const isCompleted = 
                (step === 'details' && s.id === 'description') || 
                (step === 'verify' && (s.id === 'description' || s.id === 'details'));
              
              return (
                <div key={s.id} className="flex flex-col items-center flex-1 relative z-10">
                  {/* Circle Node */}
                  <div 
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 font-sans border-2 ${
                      isCurrent 
                        ? 'bg-primary text-primary-foreground border-primary shadow-[0_0_12px_oklch(var(--primary)/0.25)] ring-4 ring-primary/10 scale-105' 
                        : isCompleted
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-muted-foreground border-border/80'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 text-primary-foreground" />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </div>

                  {/* Label */}
                  <div className="mt-2 text-center px-1">
                    <span className={`block text-[11px] sm:text-xs font-medium transition-colors duration-300 whitespace-nowrap ${
                      isCurrent 
                        ? 'text-foreground font-semibold' 
                        : isCompleted
                        ? 'text-primary font-medium'
                        : 'text-muted-foreground/60'
                    }`}>
                      <span className="hidden sm:inline">{s.label}</span>
                      <span className="inline sm:hidden">{s.shortLabel}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 1: Description Ingestion */}
      {step === 'description' && (
        <form onSubmit={handleAnalyzeDescription} className="space-y-6 animate-step-slide-in step-container-min-height">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">
              What needs to improve?
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Share your clothing frustration in your own words. You can write naturally. Mixing language dialects (e.g. Hinglish, Hindi, Bengali) is fully supported.
            </p>
          </div>

          {/* Description Textarea */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label htmlFor="frustration-description" className="text-xs font-semibold text-foreground font-sans">
                Describe your clothing frustration
              </label>
            </div>
            <div className="relative">
              {/* S1-4: min-h-[130px] ensures enough writing space on mobile */}
              {/* S1-5: red border + ring when there's a validation error */}
              <Textarea
                id="frustration-description"
                placeholder={activePlaceholders[placeholderIndex] || ''}
                value={text}
                onChange={e => setText(e.target.value)}
                maxLength={2000}
                rows={7}
                className={`bg-card hover:border-border-hover focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-sm p-4 pr-16 leading-relaxed shadow-sm transition-all duration-300 resize-none min-h-[130px] ${
                  error && text.trim().length < 5
                    ? 'border-destructive ring-1 ring-destructive/40'
                    : 'border-border'
                }`}
                aria-label="Describe your clothing frustration"
                aria-invalid={error && text.trim().length < 5 ? 'true' : undefined}
                required
              />
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`absolute top-3.5 right-3.5 p-2 rounded-xl transition-all ${
                    isRecording 
                      ? 'bg-destructive/10 text-destructive border border-destructive/20 animate-pulse' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
                  }`}
                  title={isRecording ? 'Stop voice typing' : 'Start voice typing'}
                >
                  {isRecording ? (
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider font-sans">
                      <div className="flex items-center gap-0.5 h-3.5 w-6 px-1">
                        <span className="w-0.5 h-full bg-destructive rounded-full origin-bottom animate-wave-1" />
                        <span className="w-0.5 h-full bg-destructive rounded-full origin-bottom animate-wave-2" />
                        <span className="w-0.5 h-full bg-destructive rounded-full origin-bottom animate-wave-3" />
                        <span className="w-0.5 h-full bg-destructive rounded-full origin-bottom animate-wave-4" />
                      </div>
                      Listening
                    </span>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                    </svg>
                  )}
                </button>
              )}
              <span className="absolute bottom-3 right-4 text-[10px] font-mono text-muted-foreground/60">
                {text.length}/2000
              </span>
            </div>
            {isAnalyzing && (
              <span className="text-xs text-muted-foreground flex items-center gap-1.5 mt-2 animate-pulse font-sans">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                Analyzing dialect & category...
              </span>
            )}
            {liveClassification && !isAnalyzing && (
              <div className="flex flex-col gap-3 mt-3 animate-in fade-in slide-in-from-top-2 duration-300 ease-out-cubic">
                {liveClassification.error === 'not_apparel' ? (
                  <span className="text-[11px] text-amber-600 dark:text-amber-500 flex items-center gap-1.5 leading-normal font-sans">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    We might not identify this as a clothing issue. Try adding more specific details.
                  </span>
                ) : (
                  <div className="bg-muted/30 border border-border/50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-border/30 pb-2">
                      <span className="text-[10px] font-sans font-semibold text-muted-foreground uppercase tracking-wider">
                        Real-Time Speech Interpretation
                      </span>
                      <span className="text-[10px] text-muted-foreground/80 font-mono">
                        ({liveClassification.allProblems?.length || 1} {(liveClassification.allProblems?.length || 1) === 1 ? 'complaint' : 'complaints'} detected)
                      </span>
                    </div>
                    
                    <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                      {(liveClassification.allProblems || [liveClassification]).map((prob, idx) => (
                        <div key={idx} className="bg-card/50 border border-border/40 rounded-lg p-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-foreground">
                                {CATEGORIES[prob.category]?.label || prob.category}
                              </span>
                              <span className="text-muted-foreground text-[10px]">/</span>
                              <span className="text-[11px] text-muted-foreground font-medium">
                                {CATEGORIES[prob.category]?.issues[prob.issueType] || prob.issueType}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 text-[9px] font-sans font-semibold rounded-full bg-primary/10 text-primary border border-primary/20 capitalize">
                                {prob.detectedLanguage}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {Math.round(prob.confidence * 100)}% match
                              </span>
                            </div>
                          </div>
                          
                          {prob.detectedLanguage !== 'english' && (
                            <div className="text-[11px] text-muted-foreground leading-relaxed pl-1.5 border-l-2 border-primary/20">
                              <span className="font-semibold text-[9px] uppercase tracking-wider text-muted-foreground/60 block mb-0.5">Translation</span>
                              "{prob.translatedText}"
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <span className="text-xs text-muted-foreground/80 block leading-normal italic">
              Example: "Jeans ka waistband perfect hai par bottom length is way too long, constant folding karni padti hai."
            </span>
          </div>

          {/* Manual category hint */}
          {/* S1-1: grid-cols-2 on mobile ensures pills never clip the viewport edge */}
          <div className="space-y-3 pt-2">
            <label id="category-hint-label" className="text-xs font-medium text-foreground block font-sans">
              Help guide our classification (Optional)
            </label>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2" role="group" aria-labelledby="category-hint-label">
              {CATEGORY_LIST.map(cat => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(isSelected ? '' : cat.id)}
                    className={`px-3 py-2 text-xs rounded-lg border transition-all text-left sm:text-center ${
                      isSelected 
                        ? 'bg-primary text-primary-foreground border-primary font-medium shadow-sm' 
                        : 'bg-card text-muted-foreground border-border hover:border-muted-foreground/45 hover:text-foreground'
                    }`}
                  >
                    <span className="mr-1.5" style={{ color: isSelected ? 'inherit' : cat.color }}>●</span>
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="border border-destructive/20 bg-destructive/5 text-destructive text-xs p-4 rounded-xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Privacy Signal */}
          <div className="bg-accent/40 border border-border/40 p-4 rounded-xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-foreground font-serif">Your privacy is respected</h4>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                No login required. We do not set identification cookies or log IP addresses. Your feedback will remain anonymous and is aggregated to create pressure on brands.
              </p>
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading || text.trim().length < 5} 
            className="w-full py-6 font-medium text-sm rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary-foreground" />
                Analyzing & processing...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-1.5">
                Continue
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </Button>
        </form>
      )}

      {/* STEP 2: Geography & Source */}
      {step === 'details' && (
        <form onSubmit={handleGoToVerify} className="space-y-6 animate-step-slide-in step-container-min-height">
          <div className="space-y-2">
            <button 
              type="button" 
              onClick={() => setStep('description')}
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">
              Where did this happen?
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Sharing the brand and location helps us identify which supply chains and regional QA processes need the most improvement.
            </p>
          </div>

          <div className="bg-muted/40 p-4 rounded-xl border border-border/40 text-xs text-muted-foreground italic leading-relaxed">
            "{text}"
          </div>

          <div className="space-y-4">
            {/* Brand / Outlet */}
            <div className="space-y-2 relative">
              <label htmlFor="outfit-source" className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-primary" />
                Brand or Store Name (Optional)
              </label>
              <Input 
                id="outfit-source"
                type="text" 
                placeholder="e.g. Zara, H&M, local boutique, Myntra" 
                value={majorOutfitSource} 
                onChange={e => setMajorOutfitSource(e.target.value)} 
                onFocus={() => setBrandFocused(true)}
                onBlur={() => setTimeout(() => setBrandFocused(false), 200)}
                className="bg-card border-border hover:border-border-hover focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-sm p-4 h-11"
                autoComplete="off"
              />
              {brandFocused && filteredBrands.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-card border border-border rounded-xl shadow-lg z-20 divide-y divide-border/30">
                  {filteredBrands.map(b => (
                    <button
                      key={b}
                      type="button"
                      onMouseDown={() => setMajorOutfitSource(b)}
                      className="w-full text-left px-4 py-2.5 text-xs text-foreground hover:bg-accent font-sans transition-colors focus-visible:bg-accent focus-visible:outline-none"
                    >
                      {b}
                    </button>
                  ))}
                </div>
              )}
              <span className="text-[10px] text-muted-foreground block">
                Leave blank if it's a general complaint or local market purchase.
              </span>
            </div>

            {/* Geography Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="city" className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-primary" />
                  City (Required)
                </label>
                <Input 
                  id="city" 
                  type="text" 
                  placeholder="e.g. Mumbai" 
                  value={city} 
                  onChange={e => setCity(e.target.value)} 
                  className="bg-card border-border hover:border-border-hover focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-sm p-4 h-11"
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="state" className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-primary" />
                  State (Required)
                </label>
                <Input 
                  id="state" 
                  type="text" 
                  placeholder="e.g. Maharashtra" 
                  value={state} 
                  onChange={e => setState(e.target.value)} 
                  className="bg-card border-border hover:border-border-hover focus:border-primary focus:ring-1 focus:ring-primary rounded-xl text-sm p-4 h-11"
                  required 
                />
              </div>
            </div>

            {/* Popular Cities Quick Select */}
            {/* S2-2: py-3 ensures 44px min touch target per WCAG 2.5.5 */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-sans font-semibold text-muted-foreground uppercase tracking-wider block">
                Or quick-select regional hub
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[
                  { city: 'Delhi', state: 'Delhi' },
                  { city: 'Mumbai', state: 'Maharashtra' },
                  { city: 'Bangalore', state: 'Karnataka' },
                  { city: 'Pune', state: 'Maharashtra' },
                  { city: 'Kolkata', state: 'West Bengal' },
                  { city: 'Hyderabad', state: 'Telangana' }
                ].map(loc => (
                  <button
                    key={loc.city}
                    type="button"
                    onClick={() => {
                      setCity(loc.city);
                      setState(loc.state);
                    }}
                    className="px-2 py-3 text-[10px] font-sans font-medium text-center border border-border rounded-lg bg-card hover:bg-accent text-foreground hover:border-primary/50 transition-all hover:translate-y-[-1px] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent min-h-[44px]"
                  >
                    {loc.city}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Auto submit toggle */}
          {classification && classification.confidence >= 0.8 && (
            <div className="flex items-start gap-3 p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 dark:border-emerald-500/30 rounded-xl text-xs">
              <input
                id="auto-submit"
                type="checkbox"
                checked={autoSubmit}
                onChange={e => setAutoSubmit(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary cursor-pointer accent-primary shrink-0"
              />
              <div className="space-y-0.5">
                <label htmlFor="auto-submit" className="font-semibold text-foreground cursor-pointer block">
                  One-Click Submit (Skip Review)
                </label>
                <p className="text-muted-foreground leading-normal">
                  Our AI classified this as <strong className="font-semibold text-foreground">{classification.suggestedTitle}</strong> ({Math.round(classification.confidence * 100)}% confidence). Skip the manual details validation step.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="border border-destructive/20 bg-destructive/5 text-destructive text-xs p-4 rounded-xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full py-6 font-medium text-sm rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary-foreground" />
                {autoSubmit && classification && classification.confidence >= 0.8 ? 'Sharing anonymously...' : 'Processing...'}
              </span>
            ) : (
              <span className="flex items-center justify-center gap-1.5">
                {autoSubmit && classification && classification.confidence >= 0.8 ? 'Confirm & Share Frustration' : 'Review Classification'}
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </Button>
        </form>
      )}

      {/* STEP 3: Review / Verify */}
      {step === 'verify' && classification && (
        <div className="space-y-6 animate-step-slide-in">
          <div className="space-y-2">
            <button 
              type="button" 
              onClick={() => {
                if (currentClassificationIndex > 0) {
                  const prevIdx = currentClassificationIndex - 1;
                  setCurrentClassificationIndex(prevIdx);
                  setClassification(classifications[prevIdx]);
                } else {
                  setStep('details');
                }
              }}
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">
              Is this classification correct?
            </h1>
            {classifications.length > 1 && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-primary bg-primary/5 rounded-full border border-primary/10">
                Complaint {currentClassificationIndex + 1} of {classifications.length} ({CATEGORIES[classification.category]?.label || classification.category})
              </div>
            )}
            <p className="text-muted-foreground text-sm leading-relaxed mt-1">
              Our initiative structures every frustration to identify macro trends. Feel free to refine how we categorized this.
            </p>
          </div>

          <div className="border border-border/60 bg-card rounded-2xl p-6 space-y-6 shadow-sm">
            {/* Raw Frustration Quote Box */}
            <div className="space-y-2">
              <span className="text-[10px] font-sans text-muted-foreground uppercase tracking-wider block font-semibold">Your Shared Frustration</span>
              <div className="p-4 bg-muted/30 border border-border/40 rounded-xl text-sm text-foreground leading-relaxed italic">
                "{text}"
              </div>
            </div>

            {/* Translation Output if applicable */}
            {classification.detectedLanguage !== 'english' && (
              <div className="space-y-2">
                <span className="text-[10px] font-sans text-muted-foreground uppercase tracking-wider block font-semibold">
                  English Translation ({classification.detectedLanguage})
                </span>
                <div className="p-4 bg-muted/20 border border-border/40 rounded-xl text-sm text-muted-foreground leading-relaxed">
                  {classification.translatedText}
                </div>
              </div>
            )}

            {/* Category and Issue type selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="confirm-category" className="text-xs font-semibold text-foreground">Product Category</label>
                <select
                  id="confirm-category"
                  value={classification.category}
                  onChange={e => handleEditClassification('category', e.target.value)}
                  className="w-full bg-card border border-border px-3 py-2.5 rounded-xl text-xs font-medium text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm h-11"
                >
                  {CATEGORY_LIST.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="confirm-issue-type" className="text-xs font-semibold text-foreground">Specific Issue</label>
                <select
                  id="confirm-issue-type"
                  value={classification.issueType}
                  onChange={e => handleEditClassification('issueType', e.target.value)}
                  className="w-full bg-card border border-border px-3 py-2.5 rounded-xl text-xs font-medium text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm h-11"
                >
                  {CATEGORIES[classification.category] && 
                    Object.entries(CATEGORIES[classification.category].issues).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))
                  }
                </select>
              </div>
            </div>

            {/* Title input */}
            <div className="space-y-2">
              <label htmlFor="confirm-title" className="text-xs font-semibold text-foreground">Suggested Summary Title</label>
              <Input
                id="confirm-title"
                value={classification.suggestedTitle}
                onChange={e => handleEditClassification('suggestedTitle', e.target.value)}
                className="text-xs bg-card border-border hover:border-border-hover focus:border-primary focus:ring-1 focus:ring-primary rounded-xl p-4 h-11"
              />
            </div>

            {/* Severity selector */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-foreground block">How frustrating is this?</span>
              <div className="flex gap-2">
                {['low', 'medium', 'high'].map(s => {
                  const isActive = classification.severity === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleEditClassification('severity', s)}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium uppercase tracking-wider border transition-all ${
                        isActive
                          ? s === 'high'
                            ? 'bg-destructive/10 text-destructive border-destructive/20 font-semibold'
                            : s === 'medium'
                            ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 font-semibold'
                            : 'bg-blue-500/10 text-blue-600 border-blue-500/20 font-semibold'
                          : 'bg-card text-muted-foreground border-border hover:text-foreground'
                      }`}
                    >
                      {s === 'low' ? 'Mild' : s === 'medium' ? 'Annoying' : 'Unwearable'}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {error && (
            <div className="border border-destructive/20 bg-destructive/5 text-destructive text-xs p-4 rounded-xl flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {currentClassificationIndex < classifications.length - 1 ? (
            <Button 
              onClick={() => {
                const nextIdx = currentClassificationIndex + 1;
                setCurrentClassificationIndex(nextIdx);
                setClassification(classifications[nextIdx]);
              }} 
              className="w-full py-6 font-medium text-sm rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
            >
              Confirm &amp; Next Complaint
            </Button>
          ) : (
            <Button 
              onClick={handleFinalSubmit} 
              disabled={loading}
              className="w-full py-6 font-medium text-sm rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary-foreground" />
                  Sharing anonymously...
                </span>
              ) : (
                classifications.length > 1 ? 'Confirm & Share All Frustrations' : 'Confirm & Share Frustration'
              )}
            </Button>
          )}
        </div>
      )}

      {/* STEP 4: Success View */}
      {step === 'success' && (
        <div className="border border-border/40 bg-card rounded-2xl p-8 text-center space-y-6 shadow-sm animate-step-slide-in">
          <div className="flex justify-center relative">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center relative">
              {/* Animated Sparkles around the circle */}
              <div className="absolute inset-0 animate-sparkle-burst pointer-events-none rounded-full border-2 border-dashed border-emerald-500/40 scale-125" />
              
              <svg className="w-8 h-8 text-emerald-500 animate-spring-pop" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path className="animate-stroke-draw" strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-foreground font-serif">Your voice has been added</h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
              Thank you for sharing. We've anonymously recorded your frustrations:
              <span className="block mt-2 space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {classifications.map((c, i) => (
                  <span key={i} className="block font-medium text-foreground text-xs italic bg-accent/40 px-3 py-1.5 border border-border/40 rounded-lg">
                    "{c.suggestedTitle}"
                  </span>
                ))}
              </span>
            </p>
          </div>

          <div className="bg-accent/40 border border-border/40 p-4 rounded-xl max-w-md mx-auto text-xs text-muted-foreground leading-relaxed flex gap-2 text-left">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>
              By grouping comments together, we generate public reports to pressure apparel brands to fix these common design and manufacturing failures.
            </span>
          </div>

          <div className="border-t border-border/40 pt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Button 
              onClick={() => { 
                setStep('description'); 
                setText(''); 
                setClassification(null); 
                setSelectedCategory('');
                setCity('');
                setState('');
                setMajorOutfitSource('');
              }}
              className="font-medium text-xs rounded-xl shadow-none py-5 px-5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Share Another Frustration
            </Button>
            <Button 
              variant="outline" 
              onClick={() => router.push('/feed')}
              className="font-medium text-xs rounded-xl shadow-none py-5 px-5 border-border hover:bg-muted"
            >
              View the Shared Voices Feed
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </div>
        </div>
      )}

    </div>
  );
}

export default function SubmitPage() {
  return (
    <main className="min-h-screen bg-background pt-24 pb-16">
      <Suspense fallback={
        <div className="max-w-2xl w-full px-6 mx-auto text-center py-12 text-sm text-muted-foreground font-sans animate-pulse">
          Opening submission flow...
        </div>
      }>
        <SubmitFormContent />
      </Suspense>
    </main>
  );
}
