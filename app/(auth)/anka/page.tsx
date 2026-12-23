"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

const origin = "https://anka-os.vercel.app";
const api = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");

export default function AnkaEntry() {
  const { user, login } = useAuth();
  const [message, setMessage] = useState("Checking your Anka sign-in…");
  const used = useRef(false);
  const session = useRef({ user, login });
  useEffect(() => {
    const {user, login} = session.current;
    const source = window.opener;
    const fail = () => setMessage("Could not confirm a linked employee account. Open My HR again from Sales or use your existing HRM sign-in.");
    if (!source || !api || used.current) { fail(); return; }
    const controller = new AbortController();
    const initial = localStorage.getItem("token");
    const timeout = window.setTimeout(() => { controller.abort(); fail(); }, 45000);
    async function receive(event: MessageEvent) {
      if (used.current || event.source !== source || event.origin !== origin ||
          event.data?.type !== "anka-people-entry") return;
      used.current = true;
      window.opener = null;
      const code = event.data.code;
      if (typeof code !== "string" || !/^[a-f0-9]{64}$/.test(code)) { fail(); return; }
      try {
        const response = await fetch(api + "/people/session", {
          method:"POST", cache:"no-store", redirect:"error", signal:controller.signal,
          headers:{"Content-Type":"application/json"}, body:JSON.stringify({code})
        });
        if (!response.ok) throw Error();
        const result = await response.json();
        if (controller.signal.aborted || !result.token || result.user?.role !== "employee" ||
            initial !== localStorage.getItem("token") || (user && String(user.id) !== String(result.user.id))) {
          setMessage("Another HRM session is open. Sign out of that account before trying again.");
          return;
        }
        window.clearTimeout(timeout);
        login({ ...result.user, id:String(result.user.id), token:result.token });
      } catch { fail(); }
    }
    window.addEventListener("message", receive);
    source.postMessage({type:"anka-people-ready"},origin);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("message", receive);
      controller.abort();
    };
  }, []);
  return <main className="mx-auto my-12 max-w-md space-y-4 rounded-xl border bg-white p-6">
    <h1 className="text-xl font-semibold">Anka People</h1><p role="status">{message}</p>
    <Link className="underline" href={user ? "/" : "/login"}>Open HRM</Link>
  </main>;
}
