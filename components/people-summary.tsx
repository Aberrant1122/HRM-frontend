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
type AccessStatus={paired:boolean,fresh:boolean,accepted:boolean,access:string}
function SalesSetup({id}:{id:number}){
 const [version,bump]=useState(0)
 const d=usePrivate<AccessStatus>("/people/access/"+id+"?refresh="+version)
 const [note,show]=useState(""),[busy,setBusy]=useState(false)
 const [address,type]=useState("")
 async function invite(verify=false){
  if(busy||!window.confirm(verify?"Confirm that this employee owns the paired Sales account and work address. Allow employee sign-in from that account?":"Verify the work address and Sales role in HRM first. Invite this active employee to Anka Sales with appointment-only access?"))return
  setBusy(true)
  try{
   const token=getAuthToken()
   if(!token)throw Error()
   const url=(process.env.NEXT_PUBLIC_BACKEND_URL||"").replace(/\/$/,"")
   const r=await fetch(url+"/people/access/"+id,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
     body:JSON.stringify(verify?{action:"verify",address}:{action:"invite"})})
   if(!r.ok||(await r.json()).result!==(verify?"verified":"invited"))throw Error()
   type("");show(verify?"Work address verified. Open My HR from Sales to test sign-in.":"Invitation accepted for delivery. Confirm sign-in through My HR.")
  }catch{show("Unconfirmed. Check for an existing account or pending invitation. Verify the employee in HRM before linking.")}
  finally{setBusy(false);bump(v=>v+1)}
 }
 return <section className="space-y-2 rounded-lg border bg-white p-4">
  <strong>Anka Sales</strong>
  <p>{d===undefined?"Checking access…":!d?"Access status unavailable.":d.paired?
    "Paired · "+(d.fresh?"Recent sync":"Sync pending")+" · "+(d.accepted?"HRM sign-in accepted":"Sign-in unverified")+" · "+d.access:
    d.access==="none"?"No verified link. Check for an existing Sales account first.":"Setup status · "+d.access}</p>
  {d?.paired&&d.access==="rep"&&<details>
   <summary>Verify a different Sales email</summary>
   <p>Use only after checking both identities. The address must match the existing owner-approved pairing.</p>
   <label>Sales work email<input type="email" autoComplete="off" className="block w-full border rounded p-2" value={address} onChange={e=>type(e.target.value)} /></label>
   <button type="button" className="underline" disabled={busy||!address.trim()} onClick={()=>invite(true)}>Confirm verified account</button>
  </details>}
  <div className="flex flex-wrap gap-4">
   {d?.access==="none"&&!d.paired&&<button type="button" className="underline" disabled={busy} onClick={()=>invite()}>Invite eligible Sales agent</button>}
   <button type="button" className="underline" disabled={busy} onClick={()=>bump(v=>v+1)}>Refresh access</button>
  </div>
  {note&&<p role="status">{note}</p>}
 </section>
}
export function PairEmployee({id}:{id:number}){
 return <><SalesSetup key={id} id={id}/><ManualPair key={"manual"+id} id={id}/></>
}
function ManualPair({id}:{id:number}){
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
