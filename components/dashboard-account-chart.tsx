import type {EmployeeAccountSummary} from '@/lib/types/employee.types';

export function DashboardAccountChart({summary}:{summary:EmployeeAccountSummary}) {
  const rows=[{label:'Active',value:summary.counts.active,color:'#21825c'},{label:'Inactive',value:summary.counts.inactive,color:'#aac5b7'},{label:'Suspended',value:summary.counts.suspended,color:'#d8ad68'},{label:'Unknown',value:summary.counts.unknown,color:'#dfe5e1'}];
  const total=rows.reduce((n,row)=>n+row.value,0),radius=66,circumference=2*Math.PI*radius;let offset=0;
  return <figure className="dashboard-composition" aria-label="Recorded employee account access states">
    <div className="dashboard-donut"><svg viewBox="0 0 180 180" role="img" aria-label={total?rows.map(r=>`${r.label}: ${r.value}`).join(', '):'No employee accounts recorded'}><circle cx="90" cy="90" r={radius} fill="none" stroke="#edf1ee" strokeWidth="17"/>{total>0&&rows.filter(r=>r.value>0).map(row=>{const length=row.value/total*circumference,start=offset;offset+=length;return <circle key={row.label} cx="90" cy="90" r={radius} fill="none" stroke={row.color} strokeWidth="17" strokeDasharray={`${length} ${circumference-length}`} strokeDashoffset={-start} transform="rotate(-90 90 90)"/>;})}</svg><div><strong>{total.toLocaleString()}</strong><span>accounts</span></div></div>
    <dl className="dashboard-chart-legend">{rows.map(row=><div key={row.label}><dt><i style={{backgroundColor:row.color}} aria-hidden="true"/>{row.label}</dt><dd>{row.value.toLocaleString()}</dd></div>)}</dl>
    <figcaption>Account access states, across all pages. Employment is reported separately from recorded service dates.</figcaption>
  </figure>;
}
