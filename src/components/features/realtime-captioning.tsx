
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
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
  const [interimCaption, setInterimCaption] = useState('');
  const [useSimplification, setUseSimplification] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState<string>('hi');
  const [processing, setProcessing] = useState(false);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isStartingRef = useRef(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const userLang = searchParams.get('lang') || 'en';

  // Map language codes to BCP 47 tags for SpeechRecognition
  const getSpeechRecognitionLang = (lang: string) => {
    const langMap: { [key: string]: string } = {
      en: 'en-US',
      hi: 'hi-IN',
      bn: 'bn-IN',
      te: 'te-IN',
      mr: 'mr-IN',
      ta: 'ta-IN',
      ur: 'ur-IN',
      gu: 'gu-IN',
      kn: 'kn-IN',
      or: 'or-IN',
      ml: 'ml-IN',
      pa: 'pa-IN',
      as: 'as-IN',
    };
    return langMap[lang] || 'en-US';
  };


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
    recognition.lang = getSpeechRecognitionLang(userLang);

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      
      setInterimCaption(interimTranscript);

      if (finalTranscript) {
        processCaption(finalTranscript);
      }
    };
    
    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === 'not-allowed') {
         toast({
          variant: "destructive",
          title: "Microphone Access Denied",
          description: "Please allow microphone access in your browser settings to use captioning.",
        });
      } else if (event.error !== 'aborted') { // "aborted" is expected on manual stop
        toast({
          variant: "destructive",
          title: "Recognition Error",
          description: `An error occurred: ${event.error}`,
        });
      }
      stopCapture();
    };

    recognition.onstart = () => {
      isStartingRef.current = false;
      setIsCapturing(true);
    };

    recognition.onend = () => {
       setIsCapturing(false);
       if (recognitionRef.current && isStartingRef.current) {
        // If we intended to start, but it ended, try again.
        // This can happen in some browsers.
        recognition.start();
      }
    };
    
    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLang]);
  
  useEffect(() => {
    // Auto-scroll to bottom
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [captions, interimCaption]);

  const processCaption = async (text: string) => {
    if (!text.trim()) return;

    setProcessing(true);
    setInterimCaption('');
    let simplified = text;
    let translated = '';

    try {
      if (useSimplification) {
        const simplificationInput: SimplifyRealTimeCaptionsInput = { text };
        const result = await simplifyRealTimeCaptions(simplificationInput);
        simplified = result.simplifiedText;
      }

      if (targetLanguage && targetLanguage !== userLang.split('-')[0]) {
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
    if (!recognitionRef.current || isCapturing || isStartingRef.current) {
      return;
    }
    isStartingRef.current = true;
    setCaptions([]);
    setInterimCaption('');
    try {
      recognitionRef.current.start();
    } catch (e) {
      console.error("Error starting recognition:", e);
      isStartingRef.current = false;
    }
  };

  const stopCapture = () => {
    isStartingRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error("Error stopping recognition:", e);
      }
    }
    setIsCapturing(false);
    setInterimCaption('');
  };

  const toggleCapture = () => {
    if (isCapturing) {
      stopCapture();
    } else {
      startCapture();
    }
  }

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
        <Button onClick={toggleCapture} size="lg" className="w-full md:w-auto">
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
          {captions.length === 0 && !isCapturing && !interimCaption && (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Click 'Start Captioning' to begin.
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
          {(isCapturing || processing || interimCaption) && (
             <div className="text-muted-foreground italic">
                {interimCaption ? interimCaption : (isCapturing ? "Listening..." : "Processing...")}
             </div>
          )}
        </div>
      </ScrollArea>
    </FeatureCard>
  );
}
