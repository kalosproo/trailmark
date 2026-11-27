import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/login-form";
export const metadata:Metadata={title:"Owner sign in"};
const messages:Record<string,string>={invalid:"Enter a valid email address and password.",credentials:"We couldn’t sign you in. Check your email and password.",access:"This workspace is only available to its owner.",unavailable:"We couldn’t verify access right now. Please try again."};
export default async function Login({searchParams}:{searchParams:Promise<{error?:string;status?:string}>}) {
 const params = await searchParams;
 return <main id="main" className="page login-layout"><section><p className="eyebrow">Your private workspace</p><h1>Pick up<br/>your <em>trail.</em></h1><p className="lede">Make room for the next good question, the next decision, the next piece of proof.</p></section><section className="login-card" aria-labelledby="login-title"><p className="eyebrow">Owner access</p><h2 id="login-title">Welcome back.</h2><p className="muted">Sign in with your Trailmark account.</p>{params.error && <p className="notice error" role="alert">{messages[params.error] ?? messages.credentials}</p>}{params.status==="signed-out" && <p className="notice" role="status">You’re signed out.</p>}<LoginForm/><p className="small muted">This is a single-owner workspace. Registration is closed.</p></section></main>;
}
