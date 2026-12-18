import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { TileField } from "@/components/motion/TileField";

const NotFound = () => {
  const { pathname } = useLocation();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ground">
      <TileField variant="edge" />

      <div className="shell relative z-10 w-full">
        <Reveal className="mx-auto w-full max-w-[32rem]">
          <h1 className="sr-only">404 — page not found</h1>
          <div className="term">
            <div className="term-bar">
              <span aria-hidden className="term-dot" />
              <span aria-hidden className="term-dot" />
              <span aria-hidden className="term-dot" />
              <span className="ml-auto t-label">~/404</span>
            </div>
            <div className="space-y-1.5 p-5 text-dim">
              <p className="break-all">
                <span className="text-remote/70">$</span>{" "}
                <span className="text-bone">cd {pathname}</span>
              </p>
              <p className="text-faint">out: no such file or directory</p>
              <p>
                <span className="text-remote/70">$</span> <span aria-hidden className="caret" />
              </p>
            </div>
          </div>

          <Reveal index={1} className="mt-6">
            <Link to="/" className="btn-secondary">
              <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} />
              Back home
            </Link>
          </Reveal>
        </Reveal>
      </div>
    </main>
  );
};

export default NotFound;
