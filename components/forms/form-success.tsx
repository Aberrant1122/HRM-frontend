"use client";

import { useState } from "react";
import { resendEmployeeInvite } from "@/lib/actions/employee.actions";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface FormSuccessProps {
  userId: number; delivery: string; onDelivery: (next:string)=>void;
  employeeName: string;
  onAddAnother: () => void;
}

export function FormSuccess({ employeeName, onAddAnother, delivery, userId, onDelivery }: FormSuccessProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  async function resend(){
    setBusy(true)
    setError("")
    try { onDelivery(await resendEmployeeInvite(userId)) }
    catch { setError("Check the account and email status before retrying.") }
    finally { setBusy(false) }
  }
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              {employeeName} · Account saved
            </h2>
            <p role="status" className="my-4">{delivery==="sales_invited" ? "Sales invitation accepted by the mail service. Ask the employee to sign in to Sales and choose My HR to finish setup." : delivery==="sales_review" ? "Sales invitation unconfirmed. Check the employee profile and Sales team before retrying. Do not create another employee." : delivery==="accepted" ? "Email accepted by the mail service. Activation pending." : delivery==="failed" ? "Email failed. Retry without creating another employee." : "Email status unconfirmed."}</p>
            {delivery==="failed" && <Button disabled={busy} onClick={resend}>{busy?"Retrying…":"Retry invitation"}</Button>}
            {error && <p role="alert">{error}</p>}
            <div className="grid gap-2 my-4">
              {["organization","official-managers","onboarding","probation"].map((path,i)=><Link className="underline" key={path} href={`/admin/employees/${userId}/${path}`}>{["1. Set organization","2. Assign managers","3. Start onboarding","4. Review probation"][i]}</Link>)}
              <Link href="/employment-records">Review employment dates →</Link>
            </div>
            <div className="space-y-2">
              <Button asChild className="w-full">
                <Link href="/admin/employees">View All Employees</Link>
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={onAddAnother}
              >
                Add Another Employee
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
