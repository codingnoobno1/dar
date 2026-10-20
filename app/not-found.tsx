export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-screen max-w-lg place-items-center px-6">
      <section className="panel">
        <h1 className="h2">That record is not in the demo</h1>
        <p className="lede mt-2">The property, auction or case id does not match a seeded row.</p>
        <a className="btn btn-teal mt-4" href="/marketplace">Back to the marketplace</a>
      </section>
    </main>
  );
}
