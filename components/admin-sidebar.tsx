"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Building2,
  Users,
  Clock,
  BarChart3,
  Settings,
  LogOut,
  ChevronUp,
  ChevronRight,
  User,
  UserPlus,
  Calendar,
  FileText,
  Home,
  FolderKanban,
  ListChecks,
  SquarePlus,
  Settings2,
  Timer,
  CalendarCheck,
  IdCard,
  Briefcase,
  CreditCard,
  LayoutGrid,
  UserCheck,
  UserSearch,
  TrendingUp,
  Phone,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useAuth } from "@/context/AuthContext";

const data = {
  navMain: [
    { title: "My probation decision scopes", url: "/probation-decisions", icon: FileText },
    { title: "My shared documents", url: "/my-documents", icon: FileText },
    { title: "Department categories", url: "/admin/departments", icon: FileText },
    { title: "Designation categories", url: "/admin/designations", icon: FileText },
    { title: "HR letter drafts", url: "/admin/hr-letters", icon: FileText },
    { title: "Employee document drafts", url: "/employee-documents", icon: FileText },
    { title: "Employment records", url: "/employment-records", icon: FileText },
    { title: "First recorded joiners", url: "/admin/first-recorded-joiners", icon: FileText },
    { title: "Recorded birthday month", url: "/admin/recorded-birthdays", icon: FileText },
    { title: "Employment by current department", url: "/admin/department-workforce", icon: FileText },
    { title: "Payroll record report", url: "/admin/payroll-record-report", icon: FileText },
    { title: "Approved leave calendar", url: "/admin/approved-leave-calendar", icon: FileText },
    { title: "Leave category drafts", url: "/admin/leave-category-drafts", icon: FileText },
    { title: "Leave balances", url: "/leave-balances", icon: FileText },
    { title: "Leave coverage", url: "/admin/leave-coverage-report", icon: FileText },
    { title: "Notice coverage", url: "/admin/notice-coverage-report", icon: FileText },
    { title: "Probation coverage", url: "/admin/probation-coverage-report", icon: FileText },
    { title: "Recorded headcount", url: "/admin/headcount-report", icon: FileText },
    { title: "Population comparison", url: "/admin/population-review", icon: FileText },
    { title: "Task approval permission", url: "/admin/hr-task-permissions", icon: FileText },
    { title: "HR tasks and deadlines", url: "/admin/hr-tasks", icon: FileText },
    { title: "Consolidated record reports", url: "/admin/record-reports", icon: FileText },
    { title: "Onboarding record report", url: "/admin/onboarding-record-report", icon: FileText },
    { title: "Offboarding record report", url: "/admin/offboarding-record-report", icon: FileText },
    { title: "Leave request report", url: "/admin/leave-request-report", icon: FileText },
    { title: "Leave utilization", url: "/admin/leave-utilization", icon: FileText },
    { title: "Evaluation results", url: "/admin/performance-results", icon: FileText },
    { title: "My HR tasks", url: "/hr-tasks", icon: FileText },
    { title: "HR task approvals", url: "/hr-task-approvals", icon: FileText },
    { title: "My policies and circulars", url: "/policies", icon: FileText },
    { title: "Policy publishing records", url: "/admin/policies", icon: FileText },
    { title: "My assigned evaluations", url: "/reviews", icon: FileText },
    {
      title: "Dashboard",
      url: "/admin/dashboard",
      icon: Home,
    },
    {
      title: "Employee Management",
      icon: Users,
      items: [
        {
          title: "All Employees",
          url: "/admin/employees",
          icon: Users,
        },
        {
          title: "Add Employee",
          url: "/admin/employees/add",
          icon: UserPlus,
        },
        {
          title: "Employee Profiles",
          url: "/admin/employees/profiles",
          icon: IdCard,
        },
        { title: "Onboarding", url: "/admin/onboarding", icon: ListChecks },
      ],
    },
    {
      title: "Attendance",
      icon: Clock,
      items: [
        {
          title: "Daily Attendance",
          url: "/admin/attendance",
          icon: Clock,
        },
        {
          title: "Daily Work Records",
          url: "/admin/daily-work-records",
          icon: FileText,
        },

        {
          title: "Time Tracking",
          url: "/admin/attendance/tracking",
          icon: Timer,
        },
      ],
    },
    {
      title: "Leave Management",
      icon: Calendar,
      items: [
        {
          title: "Leave Requests",
          url: "/admin/leave/requests",
          icon: CalendarCheck,
        },
        {
          title: "Leave Policies",
          url: "/admin/leave/policies",
          icon: FileText,
        },
      ],
    },
    {
      title: "Project Management",
      icon: FolderKanban,
      items: [
        {
          title: "All Projects",
          url: "/admin/projects/all-projects",
          icon: FolderKanban,
        },
        {
          title: "Add Project",
          url: "/admin/projects/add",
          icon: SquarePlus,
        },
        {
          title: "Manage Projects",
          url: "/admin/projects/manage-project",
          icon: Settings2,
        },
        {
          title: "Project Board",
          url: "/admin/kanban",
          icon: LayoutGrid,
        },
        {
          title: "Projects Reports ",
          url: "/admin/projects/project-reports",
          icon: BarChart3,
        },
      ],
    },
    {
      title: "Task Management",
      icon: ListChecks,
      items: [
        {
          title: "All Tasks",
          url: "/admin/tasks/all-tasks",
          icon: ListChecks,
        },
        {
          title: "Add Task",
          url: "/admin/tasks/add",
          icon: SquarePlus,
        },
        {
          title: "Manage Tasks",
          url: "/admin/tasks/manage-tasks",
          icon: Settings2,
        },
      ],
    },
    {
      title: "Client Management",
      icon: Briefcase,
      items: [
        {
          title: "All Clients",
          url: "/admin/clients",
          icon: Briefcase,
        },
        {
          title: "Add Client",
          url: "/admin/clients/add",
          icon: UserPlus,
        },
      ],
    },
    {
      title: "Payroll Management",
      icon: CreditCard,
      items: [
        {
          title: "Payroll Dashboard",
          url: "/admin/payroll",
          icon: BarChart3,
        },
        {
          title: "Payroll Profiles",
          url: "/admin/payroll/profiles",
          icon: IdCard,
        },
      ],
    },
    {
  title: "Lead Management",
  icon: TrendingUp,
  items: [
    {
      title: "All Leads",
      url: "/admin/leads/all-leads",
      icon: UserSearch,
    },
    {
      title: "Lead Pipeline",
      url: "/admin/leads/lead-pipeline",
      icon: BarChart3,
    },
    
   
  ],
},
  ],
};

type NavEntry={title:string;url:string;icon:typeof Home};
const navigation:NavEntry[]=data.navMain.flatMap<NavEntry>(item=>item.items?item.items:item.url?[{title:item.title,url:item.url,icon:item.icon}]:[]);
const groupIcons:Record<string,typeof Home>={'People':Users,'Time & leave':Clock,'HR operations':ListChecks,'Payroll':CreditCard,'Reports':BarChart3,'Legacy delivery':FolderKanban};
const groups=['People','Time & leave','HR operations','Payroll','Reports','Legacy delivery'];
function groupFor(url:string){
  if(/report|coverage|recorded-birthdays|first-recorded-joiners|population-review|leave-utilization|department-workforce|performance-results/.test(url))return 'Reports';
  if(/payroll/.test(url))return 'Payroll';
  if(/attendance|daily-work|leave/.test(url))return 'Time & leave';
  if(/projects|kanban|admin\/tasks/.test(url))return 'Legacy delivery';
  if(/clients|leads/.test(url))return 'Legacy delivery';
  if(/hr-tasks|hr-task|hr-letters|documents|policies|reviews|onboarding|offboarding/.test(url))return 'HR operations';
  return 'People';
}
export function AdminSidebar({...props}:React.ComponentProps<typeof Sidebar>){
 const pathname=usePathname(),{user,logout,refreshProfile}=useAuth(),router=useRouter(),{setOpenMobile}=useSidebar(),[search,setSearch]=useState('');
 useEffect(()=>{if(user?.id)refreshProfile?.();},[user?.id,refreshProfile]);
 const activeUrl=navigation.filter(item=>pathname===item.url||pathname.startsWith(item.url+'/')).sort((a,b)=>b.url.length-a.url.length)[0]?.url;
 const sections=useMemo(()=>groups.map(title=>({title,items:navigation.filter(item=>item.url!=='/admin/dashboard'&&!['/admin/clients/add','/admin/projects/add','/admin/tasks/add'].includes(item.url)&&groupFor(item.url)===title&&(!search.trim()||(item.title+' '+title).toLowerCase().includes(search.trim().toLowerCase())))})).filter(group=>group.items.length),[search]);
 return <Sidebar collapsible="icon" className="workspace-sidebar" {...props}>
  <SidebarHeader className="workspace-brand"><SidebarMenu><SidebarMenuItem><SidebarMenuButton size="lg" asChild><Link prefetch={false} href="/admin/dashboard" onClick={()=>setOpenMobile(false)}><span className="workspace-brand-mark"><Building2 size={21}/></span><span className="grid flex-1 text-left"><strong>HRM</strong><span className="workspace-brand-caption">People & operations</span></span></Link></SidebarMenuButton></SidebarMenuItem></SidebarMenu></SidebarHeader>
  <SidebarContent>
      <nav className="mx-3 mt-3 grid gap-2 rounded-xl border p-3 text-sm group-data-[collapsible=icon]:hidden" aria-label="Anka workspaces">
       <strong>Anka People</strong>
       <a href="https://anka-os.vercel.app/" target="_blank" rel="noreferrer">Project Work &amp; Sales ↗</a>
       <a href="https://anka-diversify-os-production.up.railway.app/" target="_blank" rel="noreferrer">Diversify ↗</a>
      </nav><div className="workspace-nav-search group-data-[collapsible=icon]:hidden"><Search size={15}/><input aria-label="Search navigation" placeholder="Find a page…" value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button onClick={()=>setSearch('')} aria-label="Clear navigation search">×</button>}</div>
   <SidebarGroup className="workspace-nav"><SidebarGroupContent><SidebarMenu><SidebarMenuItem><SidebarMenuButton asChild isActive={pathname==='/admin/dashboard'} tooltip="Dashboard"><Link prefetch={false} href="/admin/dashboard" onClick={()=>setOpenMobile(false)}><Home/><span>Dashboard</span></Link></SidebarMenuButton></SidebarMenuItem></SidebarMenu>
    <p className="workspace-nav-label group-data-[collapsible=icon]:hidden">Workspace</p>
    <SidebarMenu>{sections.map(group=>{const GroupIcon=groupIcons[group.title];return <Collapsible key={group.title+':'+(search?'search':'browse')} defaultOpen={!!search||group.items.some(item=>item.url===activeUrl)} className="group/nav-section"><SidebarMenuItem><CollapsibleTrigger asChild><SidebarMenuButton tooltip={group.title}><GroupIcon/><span>{group.title}</span><ChevronRight className="ml-auto transition-transform group-data-[state=open]/nav-section:rotate-90"/></SidebarMenuButton></CollapsibleTrigger><CollapsibleContent><SidebarMenuSub>{group.items.map(item=><SidebarMenuSubItem key={item.url}><SidebarMenuSubButton asChild isActive={activeUrl===item.url}><Link prefetch={false} href={item.url} onClick={()=>setOpenMobile(false)}><span>{item.title.trim()}</span></Link></SidebarMenuSubButton></SidebarMenuSubItem>)}</SidebarMenuSub></CollapsibleContent></SidebarMenuItem></Collapsible>;})}</SidebarMenu>
    {search&&!sections.length&&<div className="workspace-nav-empty">No pages match “{search}”.<button onClick={()=>setSearch('')}>Show all pages</button></div>}
   </SidebarGroupContent></SidebarGroup></SidebarContent>
  <SidebarFooter className="workspace-profile"><SidebarMenu><SidebarMenuItem><DropdownMenu><DropdownMenuTrigger asChild><SidebarMenuButton size="lg"><Avatar className="size-9"><AvatarFallback className="bg-emerald-50 text-emerald-800">{(user?.name||user?.fullName||'Admin').split(' ').map((n:string)=>n[0]).slice(0,2).join('').toUpperCase()}</AvatarFallback>{user?.profilePicture&&<Image src={user.profilePicture} alt="" width={36} height={36} className="absolute rounded-full object-cover" unoptimized/>}</Avatar><span className="grid flex-1 text-left group-data-[collapsible=icon]:hidden"><strong className="truncate text-sm font-medium">{user?.name||user?.fullName||'Admin'}</strong><span className="truncate text-xs text-muted-foreground">{user?.email}</span></span><ChevronUp className="ml-auto size-4"/></SidebarMenuButton></DropdownMenuTrigger><DropdownMenuContent side="top" align="end" className="w-60"><DropdownMenuItem onClick={()=>router.push('/admin/dashboard')}><Settings size={15}/>Dashboard</DropdownMenuItem><DropdownMenuItem onClick={()=>logout()}><LogOut size={15}/>Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu></SidebarMenuItem></SidebarMenu></SidebarFooter><SidebarRail/>
 </Sidebar>;
}
