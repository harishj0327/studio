
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { FeatureCard } from '../dashboard/feature-card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import { Mic, Volume2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// SpeechRecognition type definition for window
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

export function BidirectionalSpeech() {
  const [sttText, setSttText] = useState("");
  const [ttsText, setTtsText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const searchParams = useSearchParams();
  const userLang = searchParams.get('lang') || 'en';
  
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
        description: "Your browser does not support the Web Speech API."
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = getSpeechRecognitionLang(userLang);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSttText(transcript);
      setIsListening(false);
      toast({ title: "Speech recognized", description: "Text has been updated." });
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
       if (event.error === 'not-allowed') {
         toast({
          variant: "destructive",
          title: "Microphone Access Denied",
          description: "Please allow microphone access in your browser settings.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Recognition Error",
          description: `An error occurred: ${event.error}`,
        });
      }
      setIsListening(false);
    };

    recognition.onstart = () => {
      setIsListening(true);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    
     return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [userLang, toast]);

  const handleListen = () => {
    if (isListening || !recognitionRef.current) return;
    try {
      setSttText("");
      recognitionRef.current.start();
      toast({ title: "Listening..." });
    } catch(e) {
      console.error("Could not start recognition", e);
      if ((e as Error).name === 'InvalidStateError') {
        // This can happen if start() is called while it's already starting.
        // The isListening state should prevent this, but as a fallback:
        toast({ variant: "destructive", title: "Already listening", description: "The microphone is already active." });
      } else {
        toast({ variant: "destructive", title: "Error", description: "Could not start listening." });
      }
    }
  };

  const handleClearStt = () => {
    setSttText("");
  };

  const handleSpeak = () => {
    if (ttsText.trim() === "") {
      toast({
        variant: "destructive",
        title: "No text to speak",
        description: "Please enter some text in the box below.",
      });
      return;
    }
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(ttsText);
      window.speechSynthesis.speak(utterance);
    } else {
      toast({
        variant: "destructive",
        title: "Browser not supported",
        description: "Your browser does not support text-to-speech.",
      });
    }
  };
  
  const handleClearTts = () => {
    setTtsText("");
  };

  return (
    <FeatureCard
      title="Speech & Text Conversion"
      description="Communicate easily with two-way speech and text conversion."
      icon={Mic}
      contentClassName="p-0"
    >
      <div className="grid md:grid-cols-2 flex-1">
        {/* Speech to Text */}
        <div className="flex flex-col p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Mic className="w-5 h-5 text-primary" />
            Speech to Text
          </h3>
          <div className="relative flex-1 mb-4">
            <Textarea
              placeholder={isListening ? "Listening..." : "Your recognized speech will appear here..."}
              value={sttText}
              onChange={(e) => setSttText(e.target.value)}
              className="h-full resize-none"
              readOnly={isListening}
            />
            {sttText && (
              <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={handleClearStt}>
                <X className="h-4 w-4"/>
                <span className="sr-only">Clear text</span>
              </Button>
            )}
          </div>
          <Button onClick={handleListen} disabled={isListening}>
            <Mic className="mr-2"/>
            {isListening ? "Listening..." : "Start Listening"}
          </Button>
        </div>

        <Separator orientation="vertical" className="hidden md:block" />
        <Separator orientation="horizontal" className="md:hidden" />

        {/* Text to Speech */}
        <div className="flex flex-col p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Volume2 className="w-5 h-5 text-primary" />
            Text to Speech
          </h3>
          <div className="relative flex-1 mb-4">
            <Textarea
              placeholder="Type here to convert text to speech..."
              value={ttsText}
              onChange={(e) => setTtsText(e.target.value)}
              className="h-full resize-none"
            />
             {ttsText && (
              <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={handleClearTts}>
                <X className="h-4 w-4"/>
                <span className="sr-only">Clear text</span>
              </Button>
            )}
          </div>
          <Button onClick={handleSpeak}>
            <Volume2 className="mr-2"/>
            Speak Aloud
          </Button>
        </div>
      </div>
    </FeatureCard>
  );
}
