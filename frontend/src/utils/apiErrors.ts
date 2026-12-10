import axios from "axios";

/**
 * Traduce los nombres de campo de la API a etiquetas legibles.
 */
const FIELD_LABELS: Record<string, string> = {
    name: "Título",
    original_title: "Título original",
    year: "Año",
    type: "Tipo",
    description: "Descripción",
    seasons: "Temporadas",
    categories: "Géneros",
    actors: "Actores",
    platforms: "Plataformas",
    tracking: "Seguimiento",
    status: "Estado",
    rating: "Valoración",
    current_season: "Temporada actual",
    current_episode: "Episodio actual",
    opinion: "Opinión",
    detail: "Detalle",
    non_field_errors: "Error",
};

function humanizeField(field: string): string {
    const direct = FIELD_LABELS[field];
    if (direct) return direct;

    const first = field.split(".")[0];
    if (FIELD_LABELS[first]) return FIELD_LABELS[first];

    const last = field.split(".").pop() ?? field;
    const known = FIELD_LABELS[last];
    if (known) return known;

    return last.replace(/_/g, " ").replace(/^./, (char) => char.toUpperCase());
}

/**
 * Extrae todos los mensajes de un valor de error de DRF.
 * Soporta strings, arrays y objetos anidados.
 */
function collectMessages(value: unknown): string[] {
    if (value === null || value === undefined) return [];

    if (typeof value === "string") {
        const text = value.trim();
        // Evita volcar HTML (por ejemplo, la página de error de Django en DEBUG)
        if (!text || text.startsWith("<")) return [];
        return [text];
    }

    if (Array.isArray(value)) {
        return value.flatMap(collectMessages);
    }

    if (typeof value === "object") {
        return Object.values(value as Record<string, unknown>).flatMap(collectMessages);
    }

    return [String(value)];
}

/**
 * Aplana una respuesta de error de DRF en un mapa campo -> mensaje.
 * Los errores anidados usan notación con puntos: tracking.status,
 * categories.0.id, etc.
 */
function collectFieldErrors(
    data: unknown,
    prefix = ""
): Record<string, string> {
    const result: Record<string, string> = {};

    if (Array.isArray(data)) {
        data.forEach((item, index) => {
            const key = prefix ? `${prefix}.${index}` : String(index);
            if (typeof item === "string") {
                const text = item.trim();
                if (text && !text.startsWith("<")) result[key] = text;
                return;
            }
            Object.assign(result, collectFieldErrors(item, key));
        });
        return result;
    }

    if (data && typeof data === "object") {
        for (const [field, value] of Object.entries(data as Record<string, unknown>)) {
            const key = prefix ? `${prefix}.${field}` : field;

            if (typeof value === "string") {
                const text = value.trim();
                if (text && !text.startsWith("<")) result[key] = text;
            } else if (Array.isArray(value)) {
                const messages = collectMessages(value);
                if (messages.length) result[key] = messages.join(" ");
            } else if (value && typeof value === "object") {
                Object.assign(result, collectFieldErrors(value, key));
            }
        }
    }

    return result;
}

function formatFieldErrors(fields: Record<string, string>): string {
    return Object.entries(fields)
        .map(([field, message]) => `${humanizeField(field)}: ${message}`)
        .join(" · ");
}

export interface ApiErrorDetails {
    message: string;
    fields: Record<string, string>;
}

/**
 * Convierte cualquier error en un mensaje general y un mapa de errores por campo.
 */
export function getApiErrorDetails(
    err: unknown,
    fallback = "Se ha producido un error"
): ApiErrorDetails {
    if (!axios.isAxiosError(err)) {
        if (err instanceof Error && err.message) {
            return { message: err.message, fields: {} };
        }
        return { message: fallback, fields: {} };
    }

    const status = err.response?.status;
    const data = err.response?.data;

    if (!err.response) {
        return {
            message: "No se pudo conectar con el servidor. Comprueba que el backend esté en marcha.",
            fields: {},
        };
    }

    if (status === 401 || status === 403) {
        return {
            message: "Tu sesión ha caducado o no tienes permisos. Vuelve a iniciar sesión.",
            fields: {},
        };
    }

    let fields: Record<string, string> = {};
    let detail: string | undefined;

    if (data && typeof data === "object" && !Array.isArray(data)) {
        const obj = data as Record<string, unknown>;

        if (typeof obj.detail === "string" && obj.detail.trim()) {
            detail = obj.detail;
        } else if (typeof obj.message === "string" && obj.message.trim()) {
            detail = obj.message;
        } else {
            fields = collectFieldErrors(obj);
        }
    } else if (typeof data === "string" && data.trim() && !data.trim().startsWith("<")) {
        detail = data.trim();
    }

    if (detail) {
        return { message: detail, fields };
    }

    const formatted = formatFieldErrors(fields);
    if (formatted) {
        return {
            message: status === 400 ? `Revisa los datos: ${formatted}` : formatted,
            fields,
        };
    }

    if (status && status >= 500) {
        return {
            message: `Error interno del servidor (HTTP ${status}). Revisa la consola del backend para más detalles.`,
            fields: {},
        };
    }

    if (status === 404) {
        return { message: "No se encontró el recurso solicitado.", fields: {} };
    }

    return {
        message: status ? `${fallback} (HTTP ${status})` : fallback,
        fields: {},
    };
}

/**
 * Devuelve únicamente el mensaje general del error.
 */
export function getApiErrorMessage(
    err: unknown,
    fallback = "Se ha producido un error"
): string {
    return getApiErrorDetails(err, fallback).message;
}
