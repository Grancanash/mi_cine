import logging

from korean_romanizer.romanizer import Romanizer
from pypinyin import lazy_pinyin
import pykakasi
from deep_translator import GoogleTranslator, MyMemoryTranslator

logger = logging.getLogger(__name__)

# MyMemory exige códigos con región. Mapeo desde los códigos ISO de TMDB.
MYMEMORY_REGIONS = {
    'ar': 'ar-SA', 'cs': 'cs-CZ', 'da': 'da-DK', 'de': 'de-DE',
    'el': 'el-GR', 'en': 'en-GB', 'es': 'es-ES', 'fi': 'fi-FI',
    'fr': 'fr-FR', 'he': 'he-IL', 'hi': 'hi-IN', 'hu': 'hu-HU',
    'id': 'id-ID', 'it': 'it-IT', 'ja': 'ja-JP', 'ko': 'ko-KR',
    'nl': 'nl-NL', 'no': 'no-NO', 'pl': 'pl-PL', 'pt': 'pt-PT',
    'ro': 'ro-RO', 'ru': 'ru-RU', 'sv': 'sv-SE', 'th': 'th-TH',
    'tr': 'tr-TR', 'uk': 'uk-UA', 'vi': 'vi-VN', 'zh': 'zh-CN',
}


def romanize_text(text, language):
    try:
        if language == 'ko':  # Coreano
            return f'{Romanizer(text).romanize()} ({text})'
        elif language == 'zh':  # Chino
            pinyin = ' '.join(lazy_pinyin(text))
            return f'{pinyin} ({text})'
        elif language == 'ja':  # Japonés
            kks = pykakasi.kakasi()
            kks.setMode('H', 'a')
            kks.setMode('K', 'a')
            kks.setMode('J', 'a')
            conv = kks.getConverter()
            return f'{conv.do(text)} ({text})'
    except Exception:
        pass  # Si falla la romanización, devolvemos el texto original
    return text


def translate(text, source_language=''):
    """Traduce literalmente un título al español.

    Se usa para comparar el título original con el título oficial en español,
    que muchas veces no es una traducción directa. Prueba primero Google y,
    si falla (límite de peticiones, bloqueo...), MyMemory usando el idioma
    original que informa TMDB.

    Si ningún proveedor responde, devuelve el texto original y lo registra
    en el log (antes se devolvía el original en silencio).
    """
    if not text or not text.strip():
        return text

    source = (source_language or '').split('-')[0].lower() or 'auto'

    try:
        result = GoogleTranslator(source=source, target='es').translate(text)
        if result and result.strip():
            return result
    except Exception as exc:
        logger.info("Google no pudo traducir %r: %s", text, exc)

    mymemory_source = MYMEMORY_REGIONS.get(source)
    if mymemory_source:
        try:
            result = MyMemoryTranslator(source=mymemory_source, target='es-ES').translate(text)
            if result and result.strip():
                return result
        except Exception as exc:
            logger.warning("MyMemory no pudo traducir %r: %s", text, exc)

    logger.warning("Sin traducción literal para %r (idioma %r)", text, source_language)
    return text
