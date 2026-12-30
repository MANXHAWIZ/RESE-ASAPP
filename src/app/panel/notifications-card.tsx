"use client";

import { useEffect, useState } from "react";
import { removePush, savePush, testPush } from "./push-actions";

type Status = "loading" | "off" | "on" | "blocked" | "install-ios" | "unsupported";
type InstallEvent = Event & { prompt: () => Promise<unknown> };

const primary = "rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60";
const secondary = "rounded-xl border border-zinc-300 px-4 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-60";
const FAILED = "No se pudieron activar los avisos. Revisa tu conexión e inténtalo de nuevo.";

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(base64url.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
}

function signedWith(sub: PushSubscription, key: Uint8Array): boolean {
  const current = new Uint8Array(sub.options.applicationServerKey ?? new ArrayBuffer(0));
  return current.length === key.length && current.every((b, i) => b === key[i]);
}

const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches;
/** Los iPad modernos se presentan como Mac, pero con pantalla táctil. */
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export function NotificationsCard({ publicKey }: { publicKey: string }) {
  const [status, setStatus] = useState<Status>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onInstall);

    async function detect(): Promise<Status> {
      if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
        return isIOS() && !isInstalled() ? "install-ios" : "unsupported";
      }
      await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
      if (Notification.permission === "denied") return "blocked";
      const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (!sub || !signedWith(sub, keyBytes(publicKey))) return "off";
      // Se guarda otra vez por si el servidor la había borrado: "activados" siempre es cierto.
      const saved = await savePush(sub.toJSON());
      if (saved.error) throw new Error(saved.error);
      return "on";
    }
    detect().then(setStatus, (err) => {
      console.error(err);
      setStatus("off");
    });
    return () => window.removeEventListener("beforeinstallprompt", onInstall);
  }, [publicKey]);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError(undefined);
    setInfo(undefined);
    try {
      await work();
    } catch (err) {
      console.error(err);
      setError(FAILED);
    } finally {
      setBusy(false);
    }
  }

  const activate = () =>
    run(async () => {
      // Primero el permiso: el iPhone solo lo pregunta como respuesta directa al toque.
      const permission = await Notification.requestPermission();
      if (permission === "denied") return setStatus("blocked");
      if (permission !== "granted") return setError("Para recibir avisos, toca Permitir cuando el celular lo pregunte.");
      const key = keyBytes(publicKey);
      const { pushManager } = await navigator.serviceWorker.ready;
      let sub = await pushManager.getSubscription();
      if (sub && !signedWith(sub, key)) {
        await sub.unsubscribe();
        sub = null;
      }
      sub ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      const saved = await savePush(sub.toJSON());
      if (saved.error) return setError(saved.error);
      setStatus("on");
      const test = await testPush(sub.endpoint);
      if (test.error) setError(test.error);
      else setInfo("Listo. Te acabamos de enviar un aviso de prueba.");
    });

  const withSubscription = (work: (sub: PushSubscription) => Promise<void>) =>
    run(async () => {
      const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (sub) await work(sub);
      else setStatus("off");
    });

  const test = () =>
    withSubscription(async (sub) => {
      const result = await testPush(sub.endpoint);
      if (result.error) setError(result.error);
      else setInfo("Aviso enviado. Debe llegar en unos segundos.");
    });

  const deactivate = () =>
    withSubscription(async (sub) => {
      const result = await removePush(sub.endpoint);
      if (result.error) return setError(result.error);
      await sub.unsubscribe();
      setStatus("off");
    });

  if (status === "loading") return <div className="h-32 animate-pulse rounded-2xl bg-white" />;

  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
      <h2 className="text-lg font-semibold text-zinc-800">
        Avisos en este celular {status === "on" && <span className="text-emerald-700">· Activados ✓</span>}
      </h2>

      {status === "off" && (
        <>
          <p className="mt-1 text-sm text-zinc-600">Recibe una notificación cuando un cliente te deje un mensaje, aunque la app esté cerrada.</p>
          <button onClick={activate} disabled={busy} className={`${primary} mt-4`}>{busy ? "Activando…" : "Activar avisos"}</button>
        </>
      )}

      {status === "on" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={test} disabled={busy} className={secondary}>Enviar aviso de prueba</button>
          <button onClick={deactivate} disabled={busy} className={secondary}>Desactivar</button>
        </div>
      )}

      {status === "install-ios" && (
        <>
          <p className="mt-1 text-sm text-zinc-600">En el iPhone, primero se instala la app:</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-zinc-800">
            <li>Abre esta página en <strong>Safari</strong>.</li>
            <li>Toca <strong>Compartir</strong> y luego <strong>Agregar a inicio</strong>.</li>
            <li>Abre <strong>Reseñas</strong> desde el ícono nuevo y toca <strong>Activar avisos</strong>.</li>
          </ol>
        </>
      )}

      {status === "blocked" && (
        <p className="mt-1 text-sm text-zinc-600">
          Las notificaciones están bloqueadas para esta app. Permítelas en los ajustes de notificaciones del celular y vuelve a abrirla.
        </p>
      )}

      {status === "unsupported" && (
        <p className="mt-1 text-sm text-zinc-600">Este navegador no permite avisos. Abre el panel en Chrome (Android) o Safari (iPhone).</p>
      )}

      {installEvent && (
        <button
          onClick={() => {
            void installEvent.prompt();
            setInstallEvent(null);
          }}
          className={`${secondary} mt-3`}
        >
          Instalar la app en este dispositivo
        </button>
      )}
      <div aria-live="polite">
        {info && <p className="mt-3 text-sm text-emerald-700">{info}</p>}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </section>
  );
}
