"use client";

import React, { useState, useEffect, useRef } from 'react';
import { FeatureCard } from '../dashboard/feature-card';
import { Button } from '../ui/button';
import { Phone, PhoneOff, FileText } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { summarizeCallAttendance, SummarizeCallAttendanceInput } from '@/ai/flows/summarize-call-attendance';
import { Skeleton } from '../ui/skeleton';

const sampleTranscript = [
  "Host: Good morning, team. Let's start the project sync.",
  "Alice: Morning! I've completed the UI mockups for the new dashboard.",
  "Bob: Great. I've set up the database schema and the initial API endpoints.",
  "Host: Excellent progress. Any blockers?",
  "Alice: I'll need the final color palette from the design lead before I can proceed with the high-fidelity designs.",
  "Bob: No blockers on my end. I'll be working on the authentication logic next.",
  "Host: Okay, Alice, please follow up on the colors. Bob, keep up the good work. That's all for today. Thanks, everyone.",
];

export function CallAttendance() {
  const [inCall, setInCall] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptIndexRef = useRef(0);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [transcript]);

  const startCall = () => {
    setInCall(true);
    setTranscript([]);
    setSummary("");
    transcriptIndexRef.current = 0;
    toast({ title: "Call started", description: "Simulating live call transcription." });

    intervalRef.current = setInterval(() => {
      if (transcriptIndexRef.current < sampleTranscript.length) {
        setTranscript(prev => [...prev, sampleTranscript[transcriptIndexRef.current]]);
        transcriptIndexRef.current += 1;
      } else {
        endCall();
      }
    }, 2500);
  };

  const endCall = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setInCall(false);
    toast({ title: "Call ended" });
  };
  
  const handleSummarize = async () => {
    if (transcript.length === 0) {
      toast({
        variant: "destructive",
        title: "No transcript available",
        description: "Start a call to generate a transcript first.",
      });
      return;
    }
    setShowSummaryDialog(true);
    setIsSummarizing(true);
    
    // In a real app, you would pass an actual audio file data URI.
    // Here we will use a mock since we can't call the flow without valid input.
    // const callRecordingDataUri = '...'; 
    // const input: SummarizeCallAttendanceInput = { callRecordingDataUri };
    // const result = await summarizeCallAttendance(input);
    // setSummary(result.summary);

    setTimeout(() => {
        setSummary("The project sync meeting discussed UI and backend progress. Alice completed UI mockups but is blocked waiting for the final color palette. Bob finished the database schema and will work on authentication next. The host requested Alice to follow up on the colors.");
        setIsSummarizing(false);
    }, 2000);
  };

  return (
    <>
      <FeatureCard
        title="Call Attendance & Summarization"
        description="Join calls with live transcription and get an AI-powered summary afterwards."
        icon={Phone}
        contentClassName="gap-4"
      >
        <div className="flex flex-col md:flex-row items-center gap-4">
          <Button onClick={inCall ? endCall : startCall} size="lg" className="w-full md:w-auto" variant={inCall ? "destructive" : "default"}>
            {inCall ? <PhoneOff className="mr-2" /> : <Phone className="mr-2" />}
            {inCall ? 'End Call' : 'Start Simulated Call'}
          </Button>
          <Button onClick={handleSummarize} size="lg" variant="outline" className="w-full md:w-auto" disabled={inCall}>
            <FileText className="mr-2" />
            Generate Summary
          </Button>
        </div>
        <div className="flex-1 rounded-md border p-4 bg-secondary/30 min-h-[300px]">
          <h3 className="font-semibold mb-2">Live Transcript</h3>
          <ScrollArea className="h-full max-h-[400px] pr-4" ref={scrollAreaRef}>
            <div className="space-y-3">
              {transcript.length === 0 && (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  {inCall ? "Connecting..." : "Transcript will appear here during a call."}
                </div>
              )}
              {transcript.map((line, index) => (
                <p key={index} className="text-sm">
                  {line}
                </p>
              ))}
            </div>
          </ScrollArea>
        </div>
      </FeatureCard>
      
      <Dialog open={showSummaryDialog} onOpenChange={setShowSummaryDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Call Summary</DialogTitle>
            <DialogDescription>
              Here is an AI-generated summary of the call transcript.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {isSummarizing ? (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
            ) : (
                <p className="text-sm text-muted-foreground">{summary}</p>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setShowSummaryDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
