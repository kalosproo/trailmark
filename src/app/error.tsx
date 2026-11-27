"use client";
export default function ErrorPage({reset}:{reset:()=>void}){return <main id="main" className="page"><p className="eyebrow">A pause in the trail</p><h1>Something didn’t load.</h1><p>We couldn’t complete that request. Please try again.</p><button className="button" onClick={reset}>Try again</button></main>;}
