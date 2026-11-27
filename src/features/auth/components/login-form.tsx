"use client";
import { useState } from "react";
export function LoginForm() {
 const [pending,setPending] = useState(false);
 return <form action="/login/session" method="post" onSubmit={()=>setPending(true)} className="login-form">
 <label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="username" required maxLength={254} />
 <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required maxLength={1024} />
 <button className="button" disabled={pending}>{pending?"Signing in…":"Continue to your workspace"}<span aria-hidden="true">↗</span></button>
 <span role="status" className="sr-only">{pending?"Signing in. Please wait.":""}</span></form>;
}
