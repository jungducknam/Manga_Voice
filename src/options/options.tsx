import { createRoot } from 'react-dom/client';
import '../styles.css';

function Options() {
  return (
    <main className="panel panel--wide">
      <h1>Manga Voice</h1>
      <section className="section">
        <h2>Privacy</h2>
        <p>
          Screenshots are analyzed locally in the extension context. The MVP does not upload screenshots, OCR text,
          or comic images to a server.
        </p>
      </section>
      <section className="section">
        <h2>Activation</h2>
        <p>The extension runs only on the current tab after you enable it from the popup.</p>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<Options />);
