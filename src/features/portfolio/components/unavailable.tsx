export function Unavailable({files=false}:{files?:boolean}) {
  return <section className="empty-state" role="status"><span className="trail-node" aria-hidden="true"/>
    <h2>{files?"Files are taking a moment.":"A short pause on the trail."}</h2>
    <p>{files?"The case is available, but its attachments could not be loaded.":"The portfolio could not be loaded right now. Please try again in a little while."}</p>
    <a className="retry-link" href="">Reload this page</a>
  </section>;
}
