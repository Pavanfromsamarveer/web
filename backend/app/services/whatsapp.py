import logging
import os
import re

import httpx

logger = logging.getLogger(__name__)


def _clean(value, max_len: int, sep: str, default: str = "Not provided") -> str:
    """Newline/tab hatao, extra spaces hatao, separator wale character ko safe karo."""
    text = "" if value is None else str(value)
    text = re.sub(r"[\r\n\t]+", " ", text)
    text = re.sub(r" {2,}", " ", text).strip()
    if sep:
        text = text.replace(sep, ";")      # value ke andar separator se split na ho
    return text[:max_len] or default


def _clean_number(number: str) -> str:
    return re.sub(r"\D", "", number or "")


async def send_enquiry_notification(enquiry_data: dict) -> None:
    api_key = (os.getenv("JALPI_API_KEY") or "").strip()
    base_url = (os.getenv("JALPI_BASE_URL") or "https://app.jalpi.com/api/v1").rstrip("/")
    template_name = (os.getenv("JALPI_TEMPLATE_NAME") or "web_enquiry").strip()
    language = (os.getenv("JALPI_TEMPLATE_LANGUAGE") or "en_US").strip()
    admin_number = _clean_number(os.getenv("JALPI_ADMIN_NUMBER", ""))
    sep = os.getenv("JALPI_PARAM_SEPARATOR", ",")
    header_type = (os.getenv("JALPI_HEADER_TYPE") or "").strip()

    if not all([api_key, admin_number, template_name]):
        logger.error("Jalpi notification skipped: configuration missing")
        return

    # Order template ke {{1}} se {{6}} se match hona chahiye
    values = [
        _clean(enquiry_data.get("name"), 200, sep),       # {{1}} Full Name
        _clean(enquiry_data.get("company"), 200, sep),    # {{2}} Company Name
        _clean(enquiry_data.get("phone"), 50, sep),       # {{3}} Phone Number
        _clean(enquiry_data.get("email"), 200, sep),      # {{4}} Business Email
        _clean(enquiry_data.get("service"), 200, sep),    # {{5}} Interested In
        _clean(enquiry_data.get("message"), 1000, sep),   # {{6}} Requirements
    ]

    params = {
        "key": api_key,
        "to": admin_number,
        "TemplateName": template_name,
        "languageCode": language,
        "BodyParameter": sep.join(values),
        "IsFailOverMessage": "false",
    }
    if header_type:
        params["headertype"] = header_type

    url = f"{base_url}/GetSendTemplateMessage"

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.get(url, params=params)

        # URL ya params log nahi karte, kyunki API key unme hai
        if response.is_success:
            logger.info("Jalpi response: http=%s body=%s", response.status_code, response.text[:300])
        else:
            logger.error("Jalpi error: http=%s body=%s", response.status_code, response.text[:500])

    except httpx.HTTPError as exc:
        # logger.exception nahi, warna traceback me key wala URL aa sakta hai
        logger.error("Jalpi request failed: %s", type(exc).__name__)
    except Exception as exc:
        logger.error("Unexpected Jalpi error: %s", type(exc).__name__)