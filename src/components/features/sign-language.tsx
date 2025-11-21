"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { FeatureCard } from '../dashboard/feature-card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';
import { Hand, ArrowRight, Camera, Volume2, VideoOff } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '../ui/alert';

export function SignLanguage() {
  const [textToSign, setTextToSign] = useState("");
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognizedText, setRecognizedText] = useState("");
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const { toast } = useToast();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const signOutput = PlaceHolderImages.find(img => img.id === 'sign-language-output');

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [toast]);

  const handleRecognize = () => {
    if (!hasCameraPermission) {
      toast({ variant: 'destructive', title: 'Camera not available' });
      return;
    }
    setIsRecognizing(true);
    setRecognizedText("");
    toast({ title: "Recognizing sign...", description: "Simulating sign language recognition." });
    setTimeout(() => {
      setRecognizedText("Hello, how are you doing today?");
      setIsRecognizing(false);
    }, 3000);
  };
  
  const handleShowSign = () => {
    if (textToSign.trim() === "") {
      toast({
        variant: "destructive",
        title: "No text provided",
        description: "Please enter some text to convert to sign language.",
      });
      return;
    }
    toast({ title: "Generating sign...", description: `Simulating sign for: "${textToSign}"` });
  };

  return (
    <FeatureCard
      title="Sign Language Conversion"
      description="Translate sign language to text/speech and vice versa."
      icon={Hand}
      contentClassName="p-0"
    >
      <div className="grid md:grid-cols-2 flex-1">
        {/* Sign to Text/Speech */}
        <div className="flex flex-col p-6">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <Camera className="w-5 h-5 text-primary" />
            Sign to Text/Speech
          </h3>
          <div className="aspect-video w-full rounded-lg bg-muted overflow-hidden mb-4 flex items-center justify-center relative">
             <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            {!hasCameraPermission && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80 p-4">
                <VideoOff className="w-12 h-12 text-muted-foreground mb-2" />
                <p className="text-center text-muted-foreground">Camera access is required. Please allow access in your browser.</p>
              </div>
            )}
          </div>
          <div className="flex items-center gap-4 mb-4">
            <Button onClick={handleRecognize} disabled={isRecognizing || !hasCameraPermission} className="flex-1">
              <Hand className="mr-2" />
              {isRecognizing ? "Recognizing..." : "Recognize Sign"}
            </Button>
            <Button variant="outline" disabled={!recognizedText}>
              <Volume2 className="mr-2" />
              Speak
            </Button>
          </div>
          <Textarea
            placeholder={isRecognizing ? "Recognizing..." : "Recognized text will appear here."}
            value={recognizedText}
            readOnly
            className="h-24 resize-none"
          />
        </div>

        <Separator orientation="vertical" className="hidden md:block" />
        <Separator orientation="horizontal" className="md:hidden" />

        {/* Text/Speech to Sign */}
        <div className="flex flex-col p-6">
           <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
            <ArrowRight className="w-5 h-5 text-primary" />
            Text to Sign
          </h3>
          <Textarea
            placeholder="Type text to convert into sign language..."
            value={textToSign}
            onChange={(e) => setTextToSign(e.target.value)}
            className="h-24 resize-none mb-4"
          />
          <Button onClick={handleShowSign} className="mb-4">
            Show Sign
          </Button>
          <div className="aspect-video w-full rounded-lg bg-muted overflow-hidden flex items-center justify-center">
            {signOutput ? (
              <Image 
                src={signOutput.imageUrl} 
                alt={signOutput.description} 
                data-ai-hint={signOutput.imageHint}
                width={800}
                height={600}
                className="object-cover w-full h-full"
              />
            ) : <Skeleton className="w-full h-full"/>}
          </div>
        </div>
      </div>
    </FeatureCard>
  );
}
