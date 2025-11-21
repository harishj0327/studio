"use client"

import { 
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { Logo } from "@/components/logo"
import { Separator } from "@/components/ui/separator"
import { 
  MessageSquare, 
  Mic, 
  Hand, 
  Phone, 
  HelpCircle,
  Settings
} from "lucide-react"

type DashboardSidebarProps = {
  activeFeature: string;
  setActiveFeature: (feature: string) => void;
};

export function DashboardSidebar({ activeFeature, setActiveFeature }: DashboardSidebarProps) {
  const features = [
    { id: 'captioning', name: 'Real-time Captioning', icon: MessageSquare },
    { id: 'speech-text', name: 'Speech & Text', icon: Mic },
    { id: 'sign-language', name: 'Sign Language', icon: Hand },
    { id: 'call-summary', name: 'Call Attendance', icon: Phone },
  ]

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Logo className="w-8 h-8 text-primary" />
          <span className="text-lg font-semibold font-headline">BhashaSetu</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {features.map((feature) => (
            <SidebarMenuItem key={feature.id}>
              <SidebarMenuButton
                onClick={() => setActiveFeature(feature.id)}
                isActive={activeFeature === feature.id}
                tooltip={{ children: feature.name }}
              >
                <feature.icon />
                <span>{feature.name}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2">
        <Separator className="my-2" />
         <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={{ children: 'Settings' }}>
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={{ children: 'Help & Support' }}>
              <HelpCircle />
              <span>Help & Support</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
