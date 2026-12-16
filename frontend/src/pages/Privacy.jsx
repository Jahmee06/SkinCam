export default function Privacy() {
  return (
    <section className="page narrow prose">
      <h1>How your data is handled</h1>
      <h2>Your photo</h2>
      <p>SkinCam removes hidden details such as location, then sends the photo and the choices you ticked to Anthropic, whose Claude AI writes the report. SkinCam doesn't save the photo. Anthropic handles it under its own data policy.</p>
      <h2>Your report</h2>
      <p>The written report is saved so you can open it again. Without an account it's deleted after about 24 hours. With an account it stays until you delete it.</p>
      <h2>Your account</h2>
      <p>We store your first name, your email, the doctors you save, and a scrambled version of your password that can't be read back. Deleting your account from the Saved page removes all of it, along with every report.</p>
      <h2>Doctor searches</h2>
      <p>Only the first three digits of the ZIP code go to the national provider registry. We don't save your search.</p>
      <h2>Cookies</h2>
      <p>One cookie keeps you signed in, or links a guest to their report. There's no advertising or tracking.</p>
    </section>
  )
}
