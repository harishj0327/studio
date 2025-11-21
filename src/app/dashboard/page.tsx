"use client";

import React, { useContext } from 'react';
import { DashboardContext } from './layout';
import { RealtimeCaptioning } from '@/components/features/realtime-captioning';
import { BidirectionalSpeech } from '@/components/features/bidirectional-speech';
import { SignLanguage } from '@/components/features/sign-language';
import { CallAttendance } from '@/components/features/call-attendance';

export default function DashboardPage() {
  const { activeFeature } = useContext(DashboardContext);

  const renderFeature = () => {
    switch (activeFeature) {
      case 'captioning':
        return <RealtimeCaptioning />;
      case 'speech-text':
        return <BidirectionalSpeech />;
      case 'sign-language':
        return <SignLanguage />;
      case 'call-summary':
        return <CallAttendance />;
      default:
        return <RealtimeCaptioning />;
    }
  };

  return <div className="w-full h-full">{renderFeature()}</div>;
}
