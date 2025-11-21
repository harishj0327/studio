
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { FeatureCard } from '../dashboard/feature-card';
import { Button } from '../ui/button';
import { Mic, MicOff, Languages, MessageSquarePlus, MessageSquare, X } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { INDIAN_LANGUAGES } from '@/lib/constants';
import { simplifyRealTimeCaptions, SimplifyRealTimeCaptionsInput } from '@/ai/flows/simplify-real-time-captions';
import { translateRealTimeCaptions, TranslateRealTimeCaptionsInput } from '@/ai/flows/translate-real-time-captions';
import { useToast } from '@/hooks/use-toast';

// SpeechRecognition type definition for window
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export function RealtimeCaptioning() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [captions, setCaptions] = useState<{ original: string, simplified?: string, translated?: string }[]>([]);
  const [useSimplification, setUseSimplification] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState<string>('hi');
  const [processing, setProcessing] = useState(false);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        variant: "destructive",
        title: "Browser not supported",
        description: "Your browser does not support the Web Speech API. Please try Chrome or Edge."
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const last = event.results.length - 1;
      const transcript = event.results[last][0].transcript;
      
      if (event.results[last].isFinal) {
        processCaption(transcript);
      }
    };
    
    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      toast({
        variant: "destructive",
        title: "Recognition Error",
        description: `An error occurred: ${event.error}`,
      });
      stopCapture();
    };

    recognition.onend = () => {
      if (isCapturing) {
        // Automatically restart if it was ended by the browser and we still want to be capturing
        recognition.start();
      }
    };
    
    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [isCapturing]); // Re-create if capturing state changes, to restart if needed
  
  useEffect(() => {
    // Auto-scroll to bottom
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [captions]);

  const processCaption = async (text: string) => {
    if (!text.trim()) return;

    setProcessing(true);
    let simplified = text;
    let translated = '';

    try {
      if (useSimplification) {
        const simplificationInput: SimplifyRealTimeCaptionsInput = { text };
        const result = await simplifyRealTimeCaptions(simplificationInput);
        simplified = result.simplifiedText;
      }

      if (targetLanguage) {
        const translationInput: TranslateRealTimeCaptionsInput = { text: simplified, targetLanguage };
        const result = await translateRealTimeCaptions(translationInput);
        translated = result.translatedText;
      }
      
      setCaptions(prev => [...prev, { original: text, simplified: useSimplification ? simplified : undefined, translated }]);
    } catch (error) {
      console.error("AI processing failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to process the caption.",
      });
      // Add original text even if AI fails
      setCaptions(prev => [...prev, { original: text }]);
    } finally {
      setProcessing(false);
    }
  };

  const startCapture = () => {
    setCaptions([]);
    setIsCapturing(true);
    recognitionRef.current?.start();
  };

  const stopCapture = () => {
    setIsCapturing(false);
    recognitionRef.current?.stop();
  };

  const deleteCaption = (indexToDelete: number) => {
    setCaptions(prev => prev.filter((_, index) => index !== indexToDelete));
  };

  return (
    <FeatureCard
      title="Real-time Captioning"
      description="Converts live speech to simplified, multilingual captions."
      icon={MessageSquare}
      contentClassName="gap-4"
    >
      <div className="flex flex-col md:flex-row items-center gap-4">
        <Button onClick={isCapturing ? stopCapture : startCapture} size="lg" className="w-full md:w-auto">
          {isCapturing ? <MicOff className="mr-2" /> : <Mic className="mr-2" />}
          {isCapturing ? 'Stop Captioning' : 'Start Captioning'}
        </Button>
        <div className="flex items-center space-x-2">
          <Switch id="simplification" checked={useSimplification} onCheckedChange={setUseSimplification} />
          <Label htmlFor="simplification" className="flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4" /> Simplify Text
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <Languages className="w-5 h-5 text-muted-foreground" />
          <Select value={targetLanguage} onValueChange={setTargetLanguage}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Translate to..." />
            </SelectTrigger>
            <SelectContent>
              {INDIAN_LANGUAGES.map((lang) => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <ScrollArea className="flex-1 rounded-md border p-4 bg-secondary/30" ref={scrollAreaRef}>
        <div className="space-y-4">
          {captions.length === 0 && (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              {isCapturing ? "Listening..." : "Click 'Start Captioning' to begin."}
            </div>
          )}
          {captions.map((cap, index) => (
            <div key={index} className="relative p-3 pr-10 rounded-lg bg-card shadow-sm">
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 h-6 w-6"
                onClick={() => deleteCaption(index)}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Delete caption</span>
              </Button>
              <p className="font-semibold text-foreground">{cap.original}</p>
              {cap.simplified && <p className="text-sm text-primary mt-1"><span className="font-medium">Simplified:</span> {cap.simplified}</p>}
              {cap.translated && <p className="text-sm text-accent-foreground/80 mt-1 italic"><span className="font-medium not-italic">Translated:</span> {cap.translated}</p>}
            </div>
          ))}
          {processing && <div className="text-muted-foreground italic">Processing...</div>}
        </div>
      </ScrollArea>
    </FeatureCard>
  );
}
