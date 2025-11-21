
"use client";

import React, { useState } from 'react';
import { FeatureCard } from '../dashboard/feature-card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import { Mic, Volume2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function BidirectionalSpeech() {
  const [sttText, setSttText] = useState("");
  const [ttsText, setTtsText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();

  const handleListen = () => {
    setIsListening(true);
    toast({ title: "Listening...", description: "Simulating speech recognition." });
    setTimeout(() => {
      setSttText("This is a sample of recognized speech. The user can edit this text as needed.");
      setIsListening(false);
    }, 2000);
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
