"use client"

import { SidebarIcon } from "lucide-react"
import Image from 'next/image'
import { ModeToggle } from "@/components/modetoggle"
import { MobileNavigation } from "@/components/MobileNavigation"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  useSidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function SiteHeader() {
  const { toggleSidebar } = useSidebar()

  const handleLogoClick = () => {
    window.location.href = '/';
  };

  return (
    <header className="bg-background sticky top-0 z-50 flex w-full items-center border-b">
      <div className="flex h-(--header-height) w-full items-center gap-2 px-2 sm:px-4">
        <div className="flex items-center gap-2">
          <Button
            className="h-8 w-8 shrink-0"
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
          >
            <SidebarIcon className="h-4 w-4" />
          </Button>
          <div className="block sm:hidden">
            <MobileNavigation />
          </div>
        </div>
        <Separator orientation="vertical" className="h-4 hidden sm:block" />
        <SidebarHeader className="flex-1 min-w-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="w-fit! px-4">
              <a href="/" onClick={handleLogoClick} className="flex items-center gap-2 min-w-0">

                <div className="text-sidebar-primary-foreground flex aspect-square size-8 sm:size-11 items-center justify-center rounded-lg shrink-0">
                      <Image
                        src="/logo.png"
                        width={100}
                        height={100}
                        alt="аéза architect logo"
                        className="w-full h-full object-contain"
                      />
                </div>

                <div className="grid flex-none text-left text-sm sm:text-lg leading-4 min-w-0">
                  <span className="truncate font-medium">аéза</span>
                  <span className="truncate text-xs sm:text-sm">archiéct</span>
                </div>

              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <div className="shrink-0">
        <ModeToggle />
        </div>
      </div>
    </header>
  )
}
