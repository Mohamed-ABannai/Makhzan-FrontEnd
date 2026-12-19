import { PackageSearch } from "lucide-react";
import "../styles/NotFoundPage.css";

function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-code" aria-hidden="true">
        <span>4</span>

        <div className="not-found-icon">
          <PackageSearch size={76} strokeWidth={1.6} />
        </div>

        <span>4</span>
      </div>

      <h1>Page Not Found</h1>

      <p>The page you are looking for does not exist.</p>
    </main>
  );
}

export default NotFoundPage;
