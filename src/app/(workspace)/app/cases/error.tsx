"use client";
export default function CasesError({reset}:{reset:()=>void}){return <main id="main" className="case-heading"><div><p className="eyebrow">A pause in the trail</p><h1>We couldn’t load your work.</h1><p>Check your connection and try again. Your saved work has not been changed.</p><button className="button" onClick={reset}>Try again</button></div></main>;}
