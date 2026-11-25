"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import {ArrowUpRight, Building2, CalendarDays, Plus, RefreshCw, Users, UserCheck, UserX} from 'lucide-react';
import {DashboardAccountChart} from '@/components/dashboard-account-chart';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getEmployeeAccountSummary } from "@/lib/actions/employee.actions";
import { getAuthToken } from "@/lib/auth/token";
import type { EmployeeAccountSummary } from "@/lib/types/employee.types";
import {ConfirmationReport} from '@/components/confirmation-plan';
import {NoticeWorkforceOverview} from '@/components/notice-workforce-overview';
import { WorkforceOverview } from '@/components/workforce-overview';
import { ProbationDashboardOverview } from '@/components/probation-dashboard-overview';
import { ProbationExpiryDashboard } from '@/components/probation-expiry-dashboard';
import { ApprovedLeaveDayDashboard } from '@/components/approved-leave-day-dashboard';
import { LeaveRequestDashboardOverview } from '@/components/leave-request-dashboard-overview';
import { PendingDocumentSummary } from '@/components/pending-document-summary';
import { PendingHrTaskDashboard } from '@/components/pending-hr-task-dashboard';
import { PersonalHrReminderDashboard } from '@/components/personal-hr-reminder-dashboard';
import {UpcomingWorkforceDates} from '@/components/upcoming-workforce-dates';

type AccountActivity = {
  date: string;
  attendance: { accountsWithRecords: number; distinctAccountsByRecordedStatus: Record<string, number> };
  approvedLeaveAccounts: number;
  pendingLeaveRequests: number;
};

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [summary, setSummary] = useState<EmployeeAccountSummary | null>(null);
  const [summaryState, setSummaryState] = useState<"loading" | "ready" | "error">("loading");
  const [reload, setReload] = useState(0);
  const [dateInput, setDateInput] = useState("");
  const [report, setReport] = useState<{ date: string; version: number } | null>(null);
  const [activity, setActivity] = useState<AccountActivity | null>(null);
  const [activityState, setActivityState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  useEffect(() => {
    let cancelled = false;
    setSummaryState("loading"); setSummary(null);
    getEmployeeAccountSummary().then(value => {
      if (!cancelled) { setSummary(value); setSummaryState("ready"); }
    }).catch(() => { if (!cancelled) setSummaryState("error"); });
    return () => { cancelled = true; };
  }, [reload]);
  useEffect(() => {
    if (!report) return;
    let cancelled = false;
    setActivity(null); setActivityState("loading");
    const params = new URLSearchParams({ date: report.date });
    const base = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5005/api").replace(/\/$/, "");
    fetch(`${base}/dashboard/account-activity?${params}`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` }, cache: "no-store",
    }).then(async response => {
      if (!response.ok) throw new Error("Unavailable");
      const payload = await response.json();
      if (!payload.success || payload.data?.date !== report.date) throw new Error("Invalid response");
      if (!cancelled) { setActivity(payload.data); setActivityState("ready"); }
    }).catch(() => { if (!cancelled) setActivityState("error"); });
    return () => { cancelled = true; };
  }, [report]);
  const value = (count?: number) => count ?? (summaryState === "error" ? "Unavailable" : "…");
  const cards = [
    ["Employee accounts", summary?.counts.total, "All account statuses; all pages"],
    ["Active accounts", summary?.counts.active, "Account access enabled"],
    ["Inactive accounts", summary?.counts.inactive, `Suspended: ${summary?.counts.suspended ?? "…"}; unknown: ${summary?.counts.unknown ?? "…"}`],
    ["Configured departments", summary?.departments.activeConfigurations, "Active department configurations"],
  ] as const;
  const tabs=[['overview','Overview'],['workforce','Workforce'],['time','Attendance & leave'],['work','Tasks & documents']] as const;
  const icons=[Users,UserCheck,UserX,Building2];
  return <>
    <Header breadcrumbs={[{label:'Admin',href:'/admin'},{label:'Dashboard'}]}/>
    <main className="dashboard-surface">
      <div className="dashboard-heading"><div><p className="dashboard-eyebrow">HR workspace</p><h1>Workforce overview</h1><p>People, priorities and recorded activity in one place.</p></div><Button asChild className="dashboard-add"><Link prefetch={false} href="/admin/employees/add"><Plus size={16}/>Add employee</Link></Button></div>
      <div className="dashboard-tabs" role="tablist" aria-label="Dashboard views">{tabs.map(([id,label])=><button key={id} id={'dashboard-tab-'+id} role="tab" type="button" aria-selected={tab===id} aria-controls={'dashboard-panel-'+id} tabIndex={tab===id?0:-1} onKeyDown={event=>{const step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;if(step){event.preventDefault();const next=tabs[(tabs.findIndex(t=>t[0]===id)+step+tabs.length)%tabs.length][0];setTab(next);document.getElementById('dashboard-tab-'+next)?.focus();}if(event.key==='Home'||event.key==='End'){event.preventDefault();const next=event.key==='Home'?tabs[0][0]:tabs[tabs.length-1][0];setTab(next);document.getElementById('dashboard-tab-'+next)?.focus();}}} onClick={()=>setTab(id)}>{label}</button>)}</div>
      <section id="dashboard-panel-overview" role="tabpanel" tabIndex={0} aria-labelledby="dashboard-tab-overview" hidden={tab!=='overview'} className="dashboard-panel">
        <div className="dashboard-section-heading"><div><h2>Account overview</h2><p>Login accounts and preserved employee membership. Access status does not determine employment.</p></div><button className="dashboard-text-button" onClick={()=>setReload(n=>n+1)} aria-label="Refresh account overview"><RefreshCw size={14}/>Refresh</button></div>
        <div className="dashboard-stat-grid" aria-live="polite" aria-busy={summaryState==='loading'}>{cards.map(([label,count,description],i)=>{const Icon=icons[i];return <article className="dashboard-stat" key={label}><div className="dashboard-stat-label"><span>{label}</span><span className={'dashboard-stat-icon '+(i===0?'is-primary':'')}><Icon size={18}/></span></div><strong className={summaryState==='loading'?'dashboard-stat-loading':''}>{value(count)}</strong><p>{description}</p></article>;})}</div>
        {summaryState==='error'&&<div className="dashboard-error" role="alert">Account summary unavailable. <Button variant="outline" onClick={()=>setReload(n=>n+1)}>Retry account summary</Button></div>}
        <div className="dashboard-analysis-grid">
          <section className="dashboard-card"><div className="dashboard-card-heading"><div><h2>Account status</h2><p>Current access distribution</p></div><Users size={18}/></div>{summaryState==='ready'&&summary?<DashboardAccountChart summary={summary}/>:<div className="dashboard-chart-empty" role="status">{summaryState==='error'?'Account data unavailable. Retry the summary above.':'Loading recorded account states…'}</div>}</section>
          <section className="dashboard-card"><div className="dashboard-card-heading"><div><h2>Recorded activity</h2><p>Explore an attendance and leave snapshot</p></div><CalendarDays size={18}/></div><form className="dashboard-date-form" onSubmit={event=>{event.preventDefault();setReport(r=>({date:dateInput,version:(r?.version??0)+1}));}}><label htmlFor="activity-date">Report date<Input id="activity-date" type="date" min="1000-01-01" max="9999-12-31" required value={dateInput} onChange={e=>setDateInput(e.target.value)}/></label><Button type="submit">Load activity</Button></form>
          {activityState==='idle'&&<div className="dashboard-chart-empty"><span className="dashboard-empty-icon"><CalendarDays size={24}/></span><h3>Choose a date to begin</h3><p>View the records for a specific day. Missing attendance stays unknown.</p></div>}
          {activityState==='loading'&&<p role="status" className="dashboard-chart-empty">Loading activity…</p>}{activityState==='error'&&<div role="alert" className="dashboard-error">Activity unavailable. <Button variant="outline" onClick={()=>setReport(r=>r&&{...r,version:r.version+1})}>Retry activity</Button></div>}
          {activity&&<section aria-live="polite" aria-label="Activity results" className="dashboard-activity"><h3>Recorded activity for {activity.date}</h3><dl className="dashboard-activity-totals"><div><dt>Accounts with attendance records</dt><dd>{activity.attendance.accountsWithRecords}</dd></div><div><dt>Accounts with approved leave</dt><dd>{activity.approvedLeaveAccounts}</dd></div><div><dt>Pending leave requests (all dates)</dt><dd>{activity.pendingLeaveRequests}</dd></div></dl><h4>Distinct accounts by recorded attendance status</h4>{!Object.keys(activity.attendance.distinctAccountsByRecordedStatus).length&&<p>No attendance status records returned for this date.</p>}<dl className="dashboard-status-bars">{Object.entries(activity.attendance.distinctAccountsByRecordedStatus).map(([status,count])=><div key={status}><dt>{status}</dt><dd><span className="dashboard-bar-track"><i style={{width:Math.max(0,count)/Math.max(1,...Object.values(activity.attendance.distinctAccountsByRecordedStatus))*100+'%'}}/></span><strong>{count}</strong></dd></div>)}</dl><p>An account with conflicting records can appear in several status groups. Missing records do not establish absence. These counts are not an attendance rate or employment headcount.</p><p>Approved leave counts each account once when a request covers this date, including half-day requests.</p></section>}
          </section>
        </div>
        <div className="dashboard-section-heading"><div><h2>Your priorities</h2><p>Personal reminders and pending document records.</p></div><button className="dashboard-text-button" onClick={()=>{setTab('work');requestAnimationFrame(()=>document.getElementById('dashboard-tab-work')?.focus());}}>View HR tasks<ArrowUpRight size={15}/></button></div>
        <div className="dashboard-priority-grid dashboard-report-grid"><PersonalHrReminderDashboard/><PendingDocumentSummary/></div>
        <section className="dashboard-quick-actions" aria-label="Quick actions"><h2>Quick actions</h2><div>{[['Manage Employee Information','/admin/employees'],['View Attendance Records','/admin/attendance'],['Review Leave Requests','/admin/leave/requests'],['Manage HR tasks','/admin/hr-tasks']].map(([label,url])=><Link prefetch={false} key={url} href={url}>{label}<ArrowUpRight size={16}/></Link>)}</div></section>
      </section>
      <section id="dashboard-panel-workforce" role="tabpanel" tabIndex={0} aria-labelledby="dashboard-tab-workforce" hidden={tab!=='workforce'} className="dashboard-panel"><div className="dashboard-section-heading"><div><h2>Recorded workforce</h2><p>Choose explicit reference dates in each report. Employment and account access remain separate.</p></div><Link prefetch={false} href="/employment-records" className="dashboard-text-button">Employment records<ArrowUpRight size={15}/></Link></div><div className="dashboard-report-grid"><WorkforceOverview/><NoticeWorkforceOverview/><div className="dashboard-report-pair"><UpcomingWorkforceDates kind="birthdays"/><UpcomingWorkforceDates kind="anniversaries"/></div><ProbationDashboardOverview/><ProbationExpiryDashboard/><ConfirmationReport/></div></section>
      <section id="dashboard-panel-time" role="tabpanel" tabIndex={0} aria-labelledby="dashboard-tab-time" hidden={tab!=='time'} className="dashboard-panel"><div className="dashboard-section-heading"><div><h2>Attendance & leave</h2><p>Review recorded leave, pending requests and your selected reporting dates.</p></div><Link prefetch={false} href="/admin/attendance/calculations" className="dashboard-text-button">Attendance calculations<ArrowUpRight size={15}/></Link></div><div className="dashboard-report-grid"><ApprovedLeaveDayDashboard/><LeaveRequestDashboardOverview/></div></section>
      <section id="dashboard-panel-work" role="tabpanel" tabIndex={0} aria-labelledby="dashboard-tab-work" hidden={tab!=='work'} className="dashboard-panel"><div className="dashboard-section-heading"><div><h2>HR tasks & documents</h2><p>Filter by the active deadline stage and open the records you are authorized to review.</p></div><Link prefetch={false} href="/employee-documents" className="dashboard-text-button">Document register<ArrowUpRight size={15}/></Link></div><div className="dashboard-report-grid"><PendingHrTaskDashboard/></div></section>
      <p className="dashboard-source-note">Account overview covers all pages and account statuses. {summaryState==='ready'&&summary&&<time dateTime={summary.generatedAt}>Generated {new Date(summary.generatedAt).toLocaleString()}.</time>} Date-based workforce reports use recorded service periods.</p>
    </main>
  </>;
}
