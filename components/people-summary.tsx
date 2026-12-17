"use client"
import {useEffect,useState} from "react"
import {getAuthToken} from "@/lib/auth/token"
import {useAuth} from "@/context/AuthContext"
import Link from "next/link"
type Day={asOf:number,state:string,totals?:{sphere:number,sales:number,closed:number,meetings:number}}
type Period={recorded:number,included:number,missing:number[],unmatched:number[],duplicates:number}
function usePrivate<T>(path:string){
 const {user}=useAuth()
 const key=String(user?.id)+path
 const [item,set]=useState<{key:string,value:T|null}>()
 useEffect(()=>{
  if(!user?.id)return
  const ctrl=new AbortController(),token=getAuthToken()
  const refresh=async()=>{
   if(!token||getAuthToken()!==token)return
   try{
    const base=(process.env.NEXT_PUBLIC_BACKEND_URL||"http://localhost:5005/api").replace(/\/$/,"")
    const r=await fetch(base+path,{cache:"no-store",signal:ctrl.signal,headers:{Authorization:"Bearer "+token}})
    if(!r.ok)throw Error()
    const value=await r.json()
    if(!ctrl.signal.aborted&&token===getAuthToken())set({key,value})
   }catch{if(!ctrl.signal.aborted)set({key,value:null})}
  }
  void refresh()
  window.addEventListener("focus",refresh)
  return ()=>{ctrl.abort();window.removeEventListener("focus",refresh)}
 },[key,path,user?.id])
 return item?.key===key?item.value:undefined
}
export function WorkSummary(){
 const d=usePrivate<Day>("/people/my-day")
 return <section className="rounded-xl border border-emerald-200 bg-emerald-50 text-slate-900 p-4 space-y-2">
  <div className="flex flex-wrap justify-between gap-2"><strong>My work across Anka</strong>
   <a className="underline" href="https://anka-os.vercel.app/" target="_blank" rel="noreferrer">Open workspaces ↗</a></div>
  {d?.totals?<><div className="flex flex-wrap gap-4">{[["Open delivery",d.totals.sphere],["Open Sales tasks",d.totals.sales],["Upcoming meetings",d.totals.meetings],["Completed today",d.totals.closed]].map(([label,n])=><div key={label}><b className="text-xl">{n}</b> {label}</div>)}</div>
  <small>Direct assignments · Karachi workday · Updated {new Date(d.asOf).toLocaleString()}</small></>:<p>{d===undefined?"Checking connected work…":d?.state==="unlinked"?"Your account needs an owner review in Anka People.":"Connected work unavailable. Attendance is still available."}</p>}
  <p className="text-sm">Update delivery in Project Work. Use checkout notes for exceptions.</p>
 </section>
}
export function PayCoverage({id}:{id:number|string}){
 const d=usePrivate<Period>("/payroll/period/"+id+"/coverage")
 return <section className="rounded-xl border p-4 my-3 space-y-2"><strong>Employment and payroll check</strong>
 {d?<><p>{d.recorded} people with overlapping employment · {d.included} included in payroll · {d.duplicates} repeated rows</p>
 {([["Missing from payroll",d.missing],["No matching employment period",d.unmatched]] as const).map(([label,ids])=><div key={label}>{label} ({ids.length}) {ids.map(i=><Link className="underline mr-2" key={i} href={"/admin/employees/"+i}>#{i}</Link>)}</div>)}
 <small>Check employment dates and attendance before approval. This comparison does not determine eligibility or change pay.</small></>:<p>{d===undefined?"Checking…":"Coverage unavailable. Review the roster before approval."}</p>}</section>
}
export function PairEmployee({id}:{id:number}){
 const [code,input]=useState(""),[status,set]=useState("")
 async function pair(){
  const token=getAuthToken()
  if(!token||!window.confirm("Link this employee to the selected Anka OS account? Check both accounts first."))return
  set("Checking…")
  try{
   const base=(process.env.NEXT_PUBLIC_BACKEND_URL||"http://localhost:5005/api").replace(/\/$/,"")
   const r=await fetch(base+"/people/link",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({id,code:code.trim()})})
   if(!r.ok)throw Error()
   set("Linked. Check the next sync in Anka People.")
  }catch{set("Not confirmed. Check Anka People before generating another code.")}
  input("")
 }
 return <details className="rounded-lg border bg-white p-3 text-slate-900"><summary>Connect employee #{id} to Anka OS</summary>
 <p className="my-2 text-sm">An owner must create a code for this account. Only account and employment status, onboarding and exit progress, and availability dates are shared. HRM receives work counts.</p>
 <input type="password" autoComplete="off" className="rounded border p-2" aria-label="Anka People code" value={code} placeholder="One-time code" onChange={e=>input(e.target.value)}/>
 <button type="button" className="ml-2 rounded bg-emerald-800 p-2 text-white disabled:opacity-50" disabled={status==="Checking…"||code.trim().length!==36} onClick={pair}>Verify and link</button>
 <p role="status">{status}</p></details>
}
