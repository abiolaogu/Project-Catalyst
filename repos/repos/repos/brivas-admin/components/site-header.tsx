// // import { Button } from "@/components/ui/button"
// // import { Separator } from "@/components/ui/separator"
// // import { SidebarTrigger } from "@/components/ui/sidebar"

// // export function SiteHeader() {
// //   return (
// //     <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
// //       <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
// //         <SidebarTrigger className="-ml-1" />
// //         <Separator
// //           orientation="vertical"
// //           className="mx-2 data-[orientation=vertical]:h-4"
// //         />
// //         <h1 className="text-base font-medium">Welcome User</h1>
// //         <div className="ml-auto flex items-center gap-2">
// //           <Button variant="ghost" asChild size="sm" className="hidden sm:flex">
// //             <a
// //               href="https://github.com/shadcn-ui/ui/tree/main/apps/v4/app/(examples)/dashboard"
// //               rel="noopener noreferrer"
// //               target="_blank"
// //               className="dark:text-foreground"
// //             >
// //               GitHub
// //             </a>
// //           </Button>
// //         </div>
// //       </div>
// //     </header>
// //   )
// // }

// // "use client"

// // import { Search, Bell } from "lucide-react"
// // import { Input } from "@/components/ui/input"
// // import { Button } from "@/components/ui/button"
// // import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
// // import {
// //   DropdownMenu,
// //   DropdownMenuContent,
// //   DropdownMenuItem,
// //   DropdownMenuLabel,
// //   DropdownMenuSeparator,
// //   DropdownMenuTrigger,
// // } from "@/components/ui/dropdown-menu"

// // export function SiteHeader() {
// //   return (
// //     <header className="flex items-center justify-between px-6 py-4 bg-background border-b border-border">
// //       {/* Dashboard Title */}
// //       <div className="flex items-center">
// //         <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
// //       </div>

// //       {/* Search Bar */}
// //       <div className="flex-1 max-w-md mx-8">
// //         <div className="relative">
// //           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
// //           <Input
// //             type="search"
// //             placeholder="Search"
// //             className="pl-10 bg-input border-border focus:ring-2 focus:ring-ring focus:border-transparent"
// //           />
// //         </div>
// //       </div>

// //       {/* Right Side - Notifications and Profile */}
// //       <div className="flex items-center gap-4">
// //         {/* Notifications */}
// //         <Button variant="ghost" size="icon" className="relative">
// //           <Bell className="h-5 w-5 text-foreground" />
// //           <span className="absolute -top-1 -right-1 h-3 w-3 bg-accent rounded-full"></span>
// //         </Button>

//         {/* User Profile Dropdown */}
//         {/* <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" className="relative h-10 w-10 rounded-full">
//               <Avatar className="h-10 w-10 border-2 border-border">
//                 <AvatarImage src="/placeholder.svg?height=40&width=40" alt="User" />
//                 <AvatarFallback className="bg-muted text-muted-foreground">U</AvatarFallback>
//               </Avatar>
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent className="w-56 bg-popover border-border" align="end" forceMount>
//             <DropdownMenuLabel className="font-normal text-popover-foreground">
//               <div className="flex flex-col space-y-1">
//                 <p className="text-sm font-medium leading-none">Adamu Abu</p>
//                 <p className="text-xs leading-none text-muted-foreground">abukamsulum01@gmail.com</p>
//               </div>
//             </DropdownMenuLabel>
//             <DropdownMenuSeparator className="bg-border" />
//             <DropdownMenuItem className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
//               Profile Settings
//             </DropdownMenuItem>
//             <DropdownMenuItem className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
//               Account Settings
//             </DropdownMenuItem>
//             <DropdownMenuSeparator className="bg-border" />
//             <DropdownMenuItem className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
//               Log out
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu> */}
// //       </div>
// //     </header>
// //   )
// // }


// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Search, Bell } from "lucide-react"
// export function SiteHeader() {
//   return (
//     <header className="flex items-center justify-between px-6 py-4 bg-background border-b border-border">
//       {/* Dashboard Title */}
//       <div className="flex items-center">
//         <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
//       </div>

//       {/* Search Bar */}
//       <div className="flex-1 max-w-md mx-8">
//         <div className="relative">
//           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
//           <Input
//             type="search"
//             placeholder="Search"
//             className="pl-10 bg-input border-border focus:ring-2 focus:ring-ring focus:border-transparent"
//           />
//         </div>
//       </div>

//       {/* Right Side - Notifications and Profile */}
//       <div className="flex items-center gap-4">
//         {/* Notifications */}
//         <Button variant="ghost" size="icon" className="relative">
//           <Bell className="h-5 w-5 text-foreground" />
//           <span className="absolute -top-1 -right-1 h-3 w-3 bg-accent rounded-full"></span>
//         </Button>

//         {/* User Profile Dropdown */}
//         {/* <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" className="relative h-10 w-10 rounded-full">
//               <Avatar className="h-10 w-10 border-2 border-border">
//                 <AvatarImage src="/placeholder.svg?height=40&width=40" alt="User" />
//                 <AvatarFallback className="bg-muted text-muted-foreground">U</AvatarFallback>
//               </Avatar>
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent className="w-56 bg-popover border-border" align="end" forceMount>
//             <DropdownMenuLabel className="font-normal text-popover-foreground">
//               <div className="flex flex-col space-y-1">
//                 <p className="text-sm font-medium leading-none">Adamu Abu</p>
//                 <p className="text-xs leading-none text-muted-foreground">abukamsulum01@gmail.com</p>
//               </div>
//             </DropdownMenuLabel>
//             <DropdownMenuSeparator className="bg-border" />
//             <DropdownMenuItem className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
//               Profile Settings
//             </DropdownMenuItem>
//             <DropdownMenuItem className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
//               Account Settings
//             </DropdownMenuItem>
//             <DropdownMenuSeparator className="bg-border" />
//             <DropdownMenuItem className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
//               Log out
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu> */}
//       </div>
//     </header>
//   )
// }



"use client"

import { Search, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"

export function SiteHeader() {
  const { isMobile } = useSidebar()

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-background border-b border-border">
      {/* Left Side - Mobile Sidebar Trigger and Dashboard Title */}
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" />
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
      </div>

      {/* Search Bar - Hidden on small screens, shown on medium+ */}
      <div className="hidden md:flex flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="search"
            placeholder="Search"
            className="pl-10 bg-input border-border focus:ring-2 focus:ring-ring focus:border-transparent"
          />
        </div>
      </div>

      {/* Right Side - Notifications and Profile */}
      <div className="flex items-center gap-2 md:gap-4">
        <Button variant="ghost" size="icon" className="md:hidden">
          <Search className="h-5 w-5 text-foreground" />
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-foreground" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-accent rounded-full"></span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border-2 border-border">
                <AvatarImage src="/placeholder.svg?height=40&width=40" alt="User" />
                <AvatarFallback className="bg-muted text-muted-foreground">U</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-popover border-border" align="end" forceMount>
            <DropdownMenuLabel className="font-normal text-popover-foreground">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">Adamu Abu</p>
                <p className="text-xs leading-none text-muted-foreground">abukamsulum01@gmail.com</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
              Profile Settings
            </DropdownMenuItem>
            <DropdownMenuItem className="text-popover-foreground hover:bg-accent hover:text-accent-foreground">
              Account Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
