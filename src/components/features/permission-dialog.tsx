"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Camera, Mic, Folder } from "lucide-react";

type PermissionDialogProps = {
  open: boolean;
  onAllow: () => void;
  onDeny: () => void;
};

export function PermissionDialog({ open, onAllow, onDeny }: PermissionDialogProps) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Permissions Required</AlertDialogTitle>
          <AlertDialogDescription>
            BhashaSetu needs access to your device's features to provide the
            best experience. Please grant the following permissions.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-start gap-4">
            <Mic className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold">Microphone</h3>
              <p className="text-sm text-muted-foreground">
                To capture audio for real-time captioning and speech-to-text.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Camera className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold">Camera</h3>
              <p className="text-sm text-muted-foreground">
                To enable sign language recognition.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Folder className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold">Storage</h3>
              <p className="text-sm text-muted-foreground">
                To save call recordings and summaries.
              </p>
            </div>
          </div>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onDeny}>Deny</AlertDialogCancel>
          <AlertDialogAction onClick={onAllow}>Allow</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
