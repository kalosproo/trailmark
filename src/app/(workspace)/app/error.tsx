"use client";
export default function WorkspaceError({reset}:{reset:()=>void}) {
 return <main id="main" className="growth-section"><h1>Your workspace is temporarily unavailable.</h1><p>We could not load your data. Please try again.</p><button className="button" onClick={()=>reset()}>Try again</button></main>;
}
