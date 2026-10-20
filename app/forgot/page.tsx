export default function ForgotPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-lg place-items-center px-6">
      <section className="panel">
        <a className="text-sm text-teal" href="/login">Back to sign in</a>
        <h1 className="h2 mt-3">Password reset is simulated</h1>
        <p className="lede mt-2">This demonstration does not send email. Every seeded account uses the password demo1234.</p>
        <p className="mt-3 text-sm">alex.chen@demo.com · seller@demo.com · operator@demo.com</p>
      </section>
    </main>
  );
}
