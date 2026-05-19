"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import styles from "./SupportWidget.module.css";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

const FEEDBACK_TYPES = [
  { value: "bug", label: "🐛 Bug Report", color: "var(--destructive)" },
  { value: "suggestion", label: "💡 Suggestion", color: "var(--chart-2)" },
  { value: "improvement", label: "✨ Improvement", color: "var(--primary)" },
];

export default function SupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState("form"); // 'form' | 'screenshot' | 'annotate' | 'success'
  const [feedbackType, setFeedbackType] = useState("");
  const [message, setMessage] = useState("");
  const [screenshot, setScreenshot] = useState(null); // data URL
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [annotations, setAnnotations] = useState([]);

  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const modalRef = useRef(null);
  const previousActiveElementRef = useRef(null);

  const resetForm = () => {
    setStep("form");
    setFeedbackType("");
    setMessage("");
    setScreenshot(null);
    setAnnotations([]);

    setIsCapturing(false);
    setIsSubmitting(false);
    setError(null);
  };

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setTimeout(resetForm, 300);
  }, []);

  // Handle Escape key to close with confirmation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        const isDirty = (step === "form" && (message.trim().length > 0 || screenshot)) || step === "annotate";
        if (isDirty) {
          if (window.confirm("Are you sure you want to discard your feedback?")) {
            handleClose();
          }
        } else {
          handleClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, step, message, screenshot, handleClose]);

  // Auto-close on success
  useEffect(() => {
    if (step === "success") {
      const timer = setTimeout(() => {
        handleClose();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  // Cache and restore active element focus
  useEffect(() => {
    if (isOpen) {
      previousActiveElementRef.current = document.activeElement;
      setTimeout(() => {
        if (modalRef.current) {
          modalRef.current.focus();
        }
      }, 50);
    } else {
      if (previousActiveElementRef.current) {
        previousActiveElementRef.current.focus();
        previousActiveElementRef.current = null;
      }
    }
  }, [isOpen]);

  // Focus trap inside the modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Tab") {
        if (!modalRef.current) return;
        const focusableSelectors = [
          'a[href]',
          'area[href]',
          'input:not([disabled])',
          'select:not([disabled])',
          'textarea:not([disabled])',
          'button:not([disabled])',
          'iframe',
          'object',
          'embed',
          '[contenteditable]',
          '[tabindex]:not([tabindex^="-"])'
        ];
        const focusableElements = Array.from(
          modalRef.current.querySelectorAll(focusableSelectors.join(','))
        );

        if (focusableElements.length === 0) {
          e.preventDefault();
          return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, step]);

  // ---- Screenshot Capture ----
  const captureScreenshot = useCallback(async () => {
    setIsCapturing(true);
    // Temporarily hide the widget itself and lift anti-screenshot class
    const widget = document.getElementById("support-widget-root");
    if (widget) widget.style.display = "none";
    document.body.classList.remove("anti-screenshot-active");

    try {
      // Load html2canvas from CDN if not already loaded
      if (!window.html2canvas) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }

      const canvas = await window.html2canvas(document.body, {
        useCORS: true,
        allowTaint: true,
        scale: 1,
        logging: false,
        backgroundColor: null,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
      });
      const dataUrl = canvas.toDataURL("image/png");
      setScreenshot(dataUrl);
      setStep("annotate");
    } catch (err) {
      console.error("Screenshot capture failed:", err);
      alert("Screenshot capture failed. You can still submit without one.");
    } finally {
      if (widget) widget.style.display = "";
      setIsCapturing(false);
    }
  }, []);

  // ---- Canvas Annotation Drawing ----
  useEffect(() => {
    if (step !== "annotate" || !screenshot || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const img = new window.Image();
    img.onload = () => {
      // Scale image to fit canvas container
      const container = canvas.parentElement;
      const maxW = container.clientWidth;
      const maxH = container.clientHeight - 60; // leave space for toolbar
      const scale = Math.min(maxW / img.width, maxH / img.height, 1);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = screenshot;
  }, [step, screenshot]);

  const startDraw = (e) => {
    if (step !== "annotate") return;
    isDrawingRef.current = true;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;
    lastPosRef.current = { x, y };
  };

  const draw = (e) => {
    if (!isDrawingRef.current || step !== "annotate") return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;

    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(x, y);
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();

    lastPosRef.current = { x, y };
  };

  const stopDraw = () => {
    isDrawingRef.current = false;
  };

  const confirmAnnotation = () => {
    if (canvasRef.current) {
      setScreenshot(canvasRef.current.toDataURL("image/png"));
    }
    setStep("form");
  };

  // ---- Submit Feedback ----
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackType || !message.trim()) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: feedbackType,
          message: message.trim(),
          screenshot: screenshot || null,
          page: window.location.pathname,
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        }),
      });

      if (res.ok) {
        setStep("success");
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to submit feedback. Please try again.");
      }
    } catch (err) {
      console.error("Feedback submission error:", err);
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="support-widget-root" className={styles.root}>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          className={styles.fab}
          onClick={() => setIsOpen(true)}
          aria-label="Open support"
          aria-haspopup="dialog"
          aria-expanded={false}
          title="Need help? Report an issue."
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      )}

      {/* Modal Overlay */}
      {isOpen && (
        <div className={styles.overlay}>
          <div
            ref={modalRef}
            tabIndex={-1}
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={styles.modalHeader}>
              <h3 id="support-modal-title" className={styles.modalTitle}>
                {step === "annotate"
                  ? "Annotate Screenshot"
                  : step === "success"
                    ? "Thank You!"
                    : "Send Feedback"}
              </h3>
              <button
                className={styles.closeBtn}
                onClick={handleClose}
                aria-label="Close"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Step: Success */}
            {step === "success" && (
              <div className={styles.successView}>
                <div className={styles.successIcon}>✓</div>
                <p className={styles.successText}>
                  Your feedback has been submitted successfully. We appreciate
                  you helping us improve Prolve.
                </p>
                <Button size="sm" onClick={handleClose}>
                  Done
                </Button>
              </div>
            )}

            {/* Step: Annotate */}
            {step === "annotate" && (
              <div className={styles.annotateView}>
                <p className={styles.annotateHint}>
                  Draw on the screenshot to highlight the issue area.
                </p>
                <div className={styles.canvasWrap}>
                  <canvas
                    ref={canvasRef}
                    className={styles.canvas}
                    aria-label="Draw on the screenshot to highlight the issue area"
                    role="img"
                    onMouseDown={startDraw}
                    onMouseMove={draw}
                    onMouseUp={stopDraw}
                    onMouseLeave={stopDraw}
                    onTouchStart={startDraw}
                    onTouchMove={draw}
                    onTouchEnd={stopDraw}
                  />
                </div>
                <div className={styles.annotateActions}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setScreenshot(null);
                      setStep("form");
                    }}
                  >
                    Remove Screenshot
                  </Button>
                  <Button size="sm" onClick={confirmAnnotation}>
                    Use This Screenshot
                  </Button>
                </div>
              </div>
            )}

            {/* Step: Form */}
            {step === "form" && (
              <form className={styles.form} onSubmit={handleSubmit}>
                {error && (
                  <div className={styles.errorMessage}>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {error}
                  </div>
                )}
                {/* Type Selection */}
                <div className={styles.field}>
                  <span id="feedback-type-label" className={styles.label}>What kind of feedback?</span>
                  <div className={styles.typeGrid} role="group" aria-labelledby="feedback-type-label">
                    {FEEDBACK_TYPES.map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        aria-pressed={feedbackType === t.value}
                        className={`${styles.typeBtn} ${feedbackType === t.value ? styles.typeBtnActive : ""}`}
                        onClick={() => setFeedbackType(t.value)}
                        style={
                          feedbackType === t.value
                            ? {
                                borderColor: t.color,
                                background: `${t.color}10`,
                              }
                            : {}
                        }
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                <div className={styles.field}>
                  <label htmlFor="feedback-message" className={styles.label}>
                    Describe the issue or suggestion
                  </label>
                  <Textarea
                    id="feedback-message"
                    rows={4}
                    placeholder="Tell us what happened, what you expected, or what you'd like to see..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                {/* Screenshot */}
                <div className={styles.field}>
                  <label className={styles.label}>
                    Attach a screenshot (optional)
                  </label>
                  {screenshot ? (
                    <div className={styles.screenshotPreview}>
                      <img
                        src={screenshot}
                        alt="Captured screenshot"
                        className={styles.previewImg}
                      />
                      <div className={styles.previewActions}>
                        <button
                          type="button"
                          className={styles.retakeBtn}
                          onClick={() => {
                            setScreenshot(null);
                            captureScreenshot();
                          }}
                        >
                          Retake
                        </button>
                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => setScreenshot(null)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={styles.captureBtn}
                      onClick={captureScreenshot}
                      disabled={isCapturing}
                    >
                      {isCapturing ? (
                        <span className={styles.capturingText}>Capturing…</span>
                      ) : (
                        <>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                          </svg>
                          Capture Screenshot
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={!feedbackType || !message.trim() || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    "Submit Feedback"
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
