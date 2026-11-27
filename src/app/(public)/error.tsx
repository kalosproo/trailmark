"use client";
export default function PublicError({reset}:{reset:()=>void}) {return <main id="main" className="page"><p className="eyebrow">A short pause</p><h1>The trail is unavailable.</h1><p>Please try again in a little while.</p><button className="button" onClick={reset}>Try again</button></main>;}
