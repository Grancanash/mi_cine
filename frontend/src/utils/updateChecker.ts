/**
 * Actualización silenciosa de la PWA.
 *
 * Compara el bundle con hash que está ejecutándose con el que sirve
 * actualmente `index.html`. Si hay uno nuevo, recarga la aplicación.
 *
 * Se comprueba al abrir/volver a la app, nunca mientras se edita un
 * título ni con un diálogo abierto, para no perder datos del formulario.
 */

const CHECK_INTERVAL_MS = 5 * 60 * 1000;
const RELOAD_KEY = "mi_cine_update_reload";

function bundleFromDocument(): string {
    const script = Array.from(document.scripts).find((item) =>
        /\/assets\/index-[^/]+\.js$/.test(item.src)
    );
    return script?.src ?? "";
}

function bundleFromHtml(html: string): string {
    const match = html.match(/<script[^>]+src="([^"]*\/assets\/index-[^"]+\.js)"/);
    return match?.[1] ?? "";
}

function isTitleFormRoute(): boolean {
    const path = window.location.pathname;
    return path === "/titles/new" || /^\/titles\/\d+\/?$/.test(path);
}

function isBusyUi(): boolean {
    const active = document.activeElement;
    const editingField =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        active instanceof HTMLSelectElement;

    return editingField || Boolean(document.querySelector(".swal2-container"));
}

let lastCheck = 0;
let checking = false;

async function checkForUpdate(): Promise<void> {
    // En desarrollo no hay bundle con hash: no se hace nada.
    const current = bundleFromDocument();
    if (!current) return;

    if (checking || isTitleFormRoute() || isBusyUi()) return;
    if (Date.now() - lastCheck < CHECK_INTERVAL_MS) return;

    checking = true;
    lastCheck = Date.now();

    try {
        const response = await fetch(`/index.html?ts=${Date.now()}`, {
            cache: "no-store",
        });
        if (!response.ok) return;

        const next = bundleFromHtml(await response.text());
        if (!next) return;

        const currentPath = new URL(current, window.location.origin).pathname;
        const nextPath = new URL(next, window.location.origin).pathname;
        if (currentPath === nextPath) return;

        // Evita bucles si el servidor o un proxy siguen sirviendo lo viejo.
        if (sessionStorage.getItem(RELOAD_KEY) === nextPath) return;
        sessionStorage.setItem(RELOAD_KEY, nextPath);

        const url = new URL(window.location.href);
        url.searchParams.set("v", nextPath.split("-").pop() ?? String(Date.now()));
        window.location.replace(url.toString());
    } catch {
        // Sin red: se reintentará en la siguiente apertura.
    } finally {
        checking = false;
    }
}

export function startUpdateChecker(): void {
    window.addEventListener("pageshow", () => {
        void checkForUpdate();
    });

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            void checkForUpdate();
        }
    });
}
