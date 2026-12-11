# # import logging
# # import os
# # import re
# # from contextlib import asynccontextmanager
# # from typing import Optional

# # import httpx
# # from dotenv import load_dotenv
# # from fastapi import APIRouter, FastAPI, HTTPException
# # from fastapi.staticfiles import StaticFiles
# # from pydantic import BaseModel
# # from starlette.middleware.cors import CORSMiddleware

# # from auth_utils import create_token
# # from db import client, db, ensure_indexes
# # from models import User
# # from routers import admin as admin_router
# # from routers import auth as auth_router
# # from routers import cart as cart_router
# # from routers import catalog as catalog_router
# # from routers import commerce as commerce_router
# # from routers import orders as orders_router
# # from seed import run_seed

# # load_dotenv()

# # logging.basicConfig(
# #     level=logging.INFO,
# #     format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
# # )
# # logger = logging.getLogger("sunsu")

# # # Put these in your .env file in production; defaults are kept only as fallback
# # MSG91_AUTH_KEY = os.getenv("MSG91_AUTH_KEY", "585273A1zbRgDQ6ae183e0P1").strip()
# # MSG91_WIDGET_ID = os.getenv("MSG91_WIDGET_ID", "366a42666836363231353930").strip()
# # MSG91_TOKEN_AUTH = os.getenv("MSG91_TOKEN_AUTH", "58573Tb4WhqmiO6ae192dfp1").strip()

# # MSG91_SEND_OTP_URL = "https://api.msg91.com/api/v5/widget/sendOtp"
# # MSG91_VERIFY_OTP_URL = "https://api.msg91.com/api/v5/widget/verifyOtp"

# # # Set True so any entered valid number can receive an OTP & auto-register on verify
# # ALLOW_AUTO_REGISTER = os.getenv("ALLOW_AUTO_REGISTER", "true").lower() == "true"


# # class WidgetSendOtpInput(BaseModel):
# #     phone: str


# # class WidgetVerifyOtpInput(BaseModel):
# #     phone: str
# #     req_id: str
# #     otp: str


# # def normalize_phone_candidates(raw_phone: str) -> tuple[str, list[str]]:
# #     """
# #     Returns (e164_no_plus_for_msg91, lookup_variants_for_db).
# #     Example: '9876543210' -> ('919876543210', ['919876543210', '9876543210', '+919876543210'])
# #     """
# #     digits = re.sub(r"\D", "", raw_phone or "")
# #     if len(digits) == 10:
# #         intl = f"91{digits}"
# #     elif len(digits) == 12 and digits.startswith("91"):
# #         intl = digits
# #     else:
# #         raise HTTPException(
# #             status_code=400,
# #             detail="Enter a valid 10-digit mobile number.",
# #         )

# #     ten_digit = intl[2:]
# #     candidates = list(dict.fromkeys([intl, ten_digit, f"+{intl}"]))
# #     return intl, candidates


# # async def find_registered_user(candidates: list[str]) -> Optional[dict]:
# #     return await db.users.find_one({"phone": {"$in": candidates}})


# # def serialize_user(doc: dict) -> dict:
# #     user = User.from_mongo(doc)
# #     return {
# #         "id": user.id,
# #         "phone": user.phone,
# #         "email": user.email,
# #         "name": user.name,
# #         "is_active": user.is_active,
# #         "is_admin": user.is_admin,
# #         "created_at": user.created_at,
# #     }


# # def build_msg91_request(extra_body: dict) -> tuple[dict, dict]:
# #     if not MSG91_WIDGET_ID or (not MSG91_AUTH_KEY and not MSG91_TOKEN_AUTH):
# #         raise HTTPException(
# #             status_code=500,
# #             detail="MSG91 credentials are not configured on the server.",
# #         )

# #     headers = {"content-type": "application/json"}
# #     body = {"widgetId": MSG91_WIDGET_ID, **extra_body}

# #     if MSG91_AUTH_KEY:
# #         headers["authkey"] = MSG91_AUTH_KEY
# #     elif MSG91_TOKEN_AUTH:
# #         body["tokenAuth"] = MSG91_TOKEN_AUTH

# #     return headers, body


# # def parse_json_safe(resp: httpx.Response) -> dict:
# #     try:
# #         return resp.json() if resp.content else {}
# #     except ValueError:
# #         return {"message": resp.text}


# # @asynccontextmanager
# # async def lifespan(app: FastAPI):
# #     try:
# #         await ensure_indexes()
# #     except Exception as e:
# #         logger.warning(f"Index creation warning: {e}")
# #     await run_seed()
# #     logger.info("SUNSU API started and seeded")

# #     yield

# #     client.close()


# # app = FastAPI(title="SUNSU API", lifespan=lifespan)

# # os.makedirs("assets", exist_ok=True)
# # app.mount("/assets", StaticFiles(directory="assets"), name="assets")

# # api_router = APIRouter(prefix="/api")
# # otp_router = APIRouter(prefix="/auth", tags=["auth-otp"])


# # @api_router.get("/")
# # async def root():
# #     return {"message": "SUNSU API", "status": "ok"}


# # @api_router.get("/health")
# # async def health():
# #     return {"status": "healthy"}


# # @otp_router.post("/send-otp")
# # async def send_otp(payload: WidgetSendOtpInput):
# #     intl_phone, candidates = normalize_phone_candidates(payload.phone)
# #     user_doc = await find_registered_user(candidates)

# #     if not user_doc and not ALLOW_AUTO_REGISTER:
# #         raise HTTPException(
# #             status_code=404,
# #             detail="This mobile number is not registered.",
# #         )

# #     if user_doc and not user_doc.get("is_active", True):
# #         raise HTTPException(status_code=403, detail="Account disabled.")

# #     headers, json_body = build_msg91_request({"identifier": intl_phone})

# #     try:
# #         async with httpx.AsyncClient(timeout=15.0) as http_client:
# #             resp = await http_client.post(
# #                 MSG91_SEND_OTP_URL,
# #                 headers=headers,
# #                 json=json_body,
# #             )
# #     except httpx.RequestError as exc:
# #         logger.error(f"MSG91 sendOtp network error: {exc}")
# #         raise HTTPException(status_code=502, detail="Unable to reach OTP service.")

# #     data = parse_json_safe(resp)
# #     logger.info(f"MSG91 sendOtp status={resp.status_code} response={data}")

# #     if resp.status_code >= 400 or data.get("type") != "success":
# #         raise HTTPException(
# #             status_code=400,
# #             detail=data.get("message") or "Failed to send OTP.",
# #         )

# #     req_id = data.get("message") or data.get("reqId") or data.get("requestId")
# #     if not req_id:
# #         logger.warning(f"MSG91 sendOtp missing reqId: {data}")
# #         raise HTTPException(status_code=502, detail="OTP request ID not returned.")

# #     return {
# #         "success": True,
# #         "message": "OTP sent successfully.",
# #         "phone": intl_phone,
# #         "req_id": req_id,
# #     }


# # @otp_router.post("/verify-otp-login")
# # async def verify_otp_login(payload: WidgetVerifyOtpInput):
# #     intl_phone, candidates = normalize_phone_candidates(payload.phone)
# #     otp_clean = (payload.otp or "").strip()
# #     req_id_clean = (payload.req_id or "").strip()

# #     if not otp_clean or not req_id_clean:
# #         raise HTTPException(status_code=400, detail="req_id and OTP are required.")

# #     headers, json_body = build_msg91_request(
# #         {
# #             "reqId": req_id_clean,
# #             "otp": otp_clean,
# #         }
# #     )

# #     try:
# #         async with httpx.AsyncClient(timeout=15.0) as http_client:
# #             resp = await http_client.post(
# #                 MSG91_VERIFY_OTP_URL,
# #                 headers=headers,
# #                 json=json_body,
# #             )
# #     except httpx.RequestError as exc:
# #         logger.error(f"MSG91 verifyOtp network error: {exc}")
# #         raise HTTPException(status_code=502, detail="Unable to reach OTP service.")

# #     data = parse_json_safe(resp)
# #     logger.info(f"MSG91 verifyOtp status={resp.status_code} response={data}")

# #     if resp.status_code >= 400 or data.get("type") != "success":
# #         raise HTTPException(
# #             status_code=401,
# #             detail=data.get("message") or "Invalid or expired OTP.",
# #         )

# #     user_doc = await find_registered_user(candidates)
# #     if not user_doc and ALLOW_AUTO_REGISTER:
# #         new_user = User(phone=intl_phone)
# #         insert_res = await db.users.insert_one(new_user.to_mongo())
# #         user_doc = await db.users.find_one({"_id": insert_res.inserted_id})

# #     if not user_doc:
# #         raise HTTPException(
# #             status_code=404,
# #             detail="This mobile number is not registered.",
# #         )

# #     if not user_doc.get("is_active", True):
# #         raise HTTPException(status_code=403, detail="Account disabled.")

# #     user_id = str(user_doc["_id"])
# #     is_admin = bool(user_doc.get("is_admin", False))
# #     access_token = create_token(user_id=user_id, is_admin=is_admin)

# #     return {
# #         "access_token": access_token,
# #         "token_type": "bearer",
# #         "user": serialize_user(user_doc),
# #     }


# # app.include_router(api_router)
# # app.include_router(otp_router, prefix="/api")
# # app.include_router(auth_router.router, prefix="/api")
# # app.include_router(catalog_router.router, prefix="/api")
# # app.include_router(cart_router.router, prefix="/api")
# # app.include_router(commerce_router.router, prefix="/api")
# # app.include_router(orders_router.router, prefix="/api")
# # app.include_router(admin_router.router, prefix="/api")

# # app.add_middleware(
# #     CORSMiddleware,
# #     allow_credentials=True,
# #     allow_origins=["*"],
# #     allow_methods=["*"],
# #     allow_headers=["*"],
# # )

# # if __name__ == "__main__":
# #     import uvicorn

# #     uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)

# import logging
# import os
# import re
# from contextlib import asynccontextmanager
# from typing import Optional

# import httpx
# from dotenv import load_dotenv
# from fastapi import APIRouter, FastAPI, HTTPException
# from fastapi.staticfiles import StaticFiles
# from pydantic import BaseModel
# from starlette.middleware.cors import CORSMiddleware

# from auth_utils import create_token
# from db import client, db, ensure_indexes
# from models import User
# from routers import admin as admin_router
# from routers import auth as auth_router
# from routers import cart as cart_router
# from routers import catalog as catalog_router
# from routers import commerce as commerce_router
# from routers import orders as orders_router
# from seed import run_seed

# load_dotenv()

# logging.basicConfig(
#     level=logging.INFO,
#     format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
# )
# logger = logging.getLogger("sunsu")

# DEFAULT_MSG91_AUTH_KEY = "585273A1zbRgDQ6ae183e0P1"
# DEFAULT_MSG91_WIDGET_ID = "366a42666836363231353930"
# DEFAULT_MSG91_TOKEN_AUTH = "58573Tb4WhqmiO6ae192dfp1"


# def get_env_or_default(key: str, default: str) -> str:
#     val = (os.getenv(key) or "").strip()
#     return val if val else default


# MSG91_AUTH_KEY = get_env_or_default("MSG91_AUTH_KEY", DEFAULT_MSG91_AUTH_KEY)
# MSG91_WIDGET_ID = get_env_or_default("MSG91_WIDGET_ID", DEFAULT_MSG91_WIDGET_ID)
# MSG91_TOKEN_AUTH = get_env_or_default("MSG91_TOKEN_AUTH", DEFAULT_MSG91_TOKEN_AUTH)

# MSG91_SEND_OTP_URL = "https://api.msg91.com/api/v5/widget/sendOtp"
# MSG91_VERIFY_OTP_URL = "https://api.msg91.com/api/v5/widget/verifyOtp"

# # Set True so any entered valid number can receive an OTP & auto-register on verify
# ALLOW_AUTO_REGISTER = os.getenv("ALLOW_AUTO_REGISTER", "true").lower() == "true"


# class WidgetSendOtpInput(BaseModel):
#     phone: str


# class WidgetVerifyOtpInput(BaseModel):
#     phone: str
#     req_id: str
#     otp: str


# def normalize_phone_candidates(raw_phone: str) -> tuple[str, list[str]]:
#     """
#     Returns (e164_no_plus_for_msg91, lookup_variants_for_db).
#     Example: '9876543210' -> ('919876543210', ['919876543210', '9876543210', '+919876543210'])
#     """
#     digits = re.sub(r"\D", "", raw_phone or "")
#     if len(digits) == 10:
#         intl = f"91{digits}"
#     elif len(digits) == 12 and digits.startswith("91"):
#         intl = digits
#     else:
#         raise HTTPException(
#             status_code=400,
#             detail="Enter a valid 10-digit mobile number.",
#         )

#     ten_digit = intl[2:]
#     candidates = list(dict.fromkeys([intl, ten_digit, f"+{intl}"]))
#     return intl, candidates


# async def find_registered_user(candidates: list[str]) -> Optional[dict]:
#     return await db.users.find_one({"phone": {"$in": candidates}})


# def serialize_user(doc: dict) -> dict:
#     user = User.from_mongo(doc)
#     return {
#         "id": user.id,
#         "phone": user.phone,
#         "email": user.email,
#         "name": user.name,
#         "is_active": user.is_active,
#         "is_admin": user.is_admin,
#         "created_at": user.created_at,
#     }


# def build_msg91_request(extra_body: dict) -> tuple[dict, dict]:
#     if not MSG91_WIDGET_ID or (not MSG91_AUTH_KEY and not MSG91_TOKEN_AUTH):
#         raise HTTPException(
#             status_code=500,
#             detail="MSG91 credentials are not configured on the server.",
#         )

#     headers = {
#         "content-type": "application/json",
#         "accept": "application/json",
#     }
#     body: dict = {
#         "widgetId": MSG91_WIDGET_ID,
#         **extra_body,
#     }

#     # Prefer tokenAuth in body for widget v5 when available, or authkey header as fallback
#     if MSG91_TOKEN_AUTH:
#         body["tokenAuth"] = MSG91_TOKEN_AUTH
#     elif MSG91_AUTH_KEY:
#         headers["authkey"] = MSG91_AUTH_KEY

#     return headers, body


# def parse_json_safe(resp: httpx.Response) -> dict:
#     try:
#         return resp.json() if resp.content else {}
#     except ValueError:
#         return {"message": resp.text}


# def extract_req_id(data: dict) -> Optional[str]:
#     for key in ("reqId", "requestId", "message"):
#         val = data.get(key)
#         if isinstance(val, str) and val.strip():
#             return val.strip()
#     nested = data.get("data")
#     if isinstance(nested, dict):
#         for key in ("reqId", "requestId", "message"):
#             val = nested.get(key)
#             if isinstance(val, str) and val.strip():
#                 return val.strip()
#     return None


# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     try:
#         await ensure_indexes()
#     except Exception as e:
#         logger.warning(f"Index creation warning: {e}")
#     await run_seed()
#     logger.info("SUNSU API started and seeded")

#     yield

#     client.close()


# app = FastAPI(title="SUNSU API", lifespan=lifespan)

# os.makedirs("assets", exist_ok=True)
# app.mount("/assets", StaticFiles(directory="assets"), name="assets")

# api_router = APIRouter(prefix="/api")
# otp_router = APIRouter(prefix="/auth", tags=["auth-otp"])


# @api_router.get("/")
# async def root():
#     return {"message": "SUNSU API", "status": "ok"}


# @api_router.get("/health")
# async def health():
#     return {"status": "healthy"}


# @otp_router.post("/send-otp")
# async def send_otp(payload: WidgetSendOtpInput):
#     intl_phone, candidates = normalize_phone_candidates(payload.phone)
#     user_doc = await find_registered_user(candidates)

#     if not user_doc and not ALLOW_AUTO_REGISTER:
#         raise HTTPException(
#             status_code=404,
#             detail="This mobile number is not registered.",
#         )

#     if user_doc and not user_doc.get("is_active", True):
#         raise HTTPException(status_code=403, detail="Account disabled.")

#     headers, json_body = build_msg91_request({"identifier": intl_phone})

#     try:
#         async with httpx.AsyncClient(timeout=15.0) as http_client:
#             resp = await http_client.post(
#                 MSG91_SEND_OTP_URL,
#                 headers=headers,
#                 json=json_body,
#             )
#     except httpx.RequestError as exc:
#         logger.error(f"MSG91 sendOtp network error: {exc}")
#         raise HTTPException(status_code=502, detail="Unable to reach OTP service.")

#     data = parse_json_safe(resp)
#     logger.info(f"MSG91 sendOtp status={resp.status_code} response={data}")

#     if resp.status_code >= 400 or data.get("type") == "error":
#         detail_msg = (
#             data.get("message")
#             or data.get("errors")
#             or "Failed to send OTP."
#         )
#         raise HTTPException(
#             status_code=400,
#             detail=str(detail_msg),
#         )

#     req_id = extract_req_id(data)
#     if not req_id:
#         logger.warning(f"MSG91 sendOtp missing reqId: {data}")
#         raise HTTPException(status_code=502, detail="OTP request ID not returned.")

#     return {
#         "success": True,
#         "message": "OTP sent successfully.",
#         "phone": intl_phone,
#         "req_id": req_id,
#     }


# @otp_router.post("/verify-otp-login")
# async def verify_otp_login(payload: WidgetVerifyOtpInput):
#     intl_phone, candidates = normalize_phone_candidates(payload.phone)
#     otp_clean = (payload.otp or "").strip()
#     req_id_clean = (payload.req_id or "").strip()

#     if not otp_clean or not req_id_clean:
#         raise HTTPException(status_code=400, detail="req_id and OTP are required.")

#     headers, json_body = build_msg91_request(
#         {
#             "reqId": req_id_clean,
#             "otp": otp_clean,
#         }
#     )

#     try:
#         async with httpx.AsyncClient(timeout=15.0) as http_client:
#             resp = await http_client.post(
#                 MSG91_VERIFY_OTP_URL,
#                 headers=headers,
#                 json=json_body,
#             )
#     except httpx.RequestError as exc:
#         logger.error(f"MSG91 verifyOtp network error: {exc}")
#         raise HTTPException(status_code=502, detail="Unable to reach OTP service.")

#     data = parse_json_safe(resp)
#     logger.info(f"MSG91 verifyOtp status={resp.status_code} response={data}")

#     if resp.status_code >= 400 or data.get("type") == "error":
#         raise HTTPException(
#             status_code=401,
#             detail=data.get("message") or "Invalid or expired OTP.",
#         )

#     user_doc = await find_registered_user(candidates)
#     if not user_doc and ALLOW_AUTO_REGISTER:
#         new_user = User(phone=intl_phone)
#         insert_res = await db.users.insert_one(new_user.to_mongo())
#         user_doc = await db.users.find_one({"_id": insert_res.inserted_id})

#     if not user_doc:
#         raise HTTPException(
#             status_code=404,
#             detail="This mobile number is not registered.",
#         )

#     if not user_doc.get("is_active", True):
#         raise HTTPException(status_code=403, detail="Account disabled.")

#     user_id = str(user_doc["_id"])
#     is_admin = bool(user_doc.get("is_admin", False))
#     access_token = create_token(user_id=user_id, is_admin=is_admin)

#     return {
#         "access_token": access_token,
#         "token_type": "bearer",
#         "user": serialize_user(user_doc),
#     }


# app.include_router(api_router)
# app.include_router(otp_router, prefix="/api")
# app.include_router(auth_router.router, prefix="/api")
# app.include_router(catalog_router.router, prefix="/api")
# app.include_router(cart_router.router, prefix="/api")
# app.include_router(commerce_router.router, prefix="/api")
# app.include_router(orders_router.router, prefix="/api")
# app.include_router(admin_router.router, prefix="/api")

# app.add_middleware(
#     CORSMiddleware,
#     allow_credentials=True,
#     allow_origins=["*"],
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# if __name__ == "__main__":
#     import uvicorn

#     uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)

import logging
import os
import re
from contextlib import asynccontextmanager
from typing import Optional

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from starlette.middleware.cors import CORSMiddleware

from auth_utils import create_token
from db import client, db, ensure_indexes
from models import User
from routers import admin as admin_router
from routers import auth as auth_router
from routers import cart as cart_router
from routers import catalog as catalog_router
from routers import commerce as commerce_router
from routers import orders as orders_router
from seed import run_seed

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("sunsu")


def get_env_str(key: str) -> str:
    return (os.getenv(key) or "").strip()


 MSG91_AUTH_KEY = os.getenv("MSG91_AUTH_KEY", "585273A1zbRgDQ6ae183e0P1").strip()
 MSG91_WIDGET_ID = os.getenv("MSG91_WIDGET_ID", "366a42666836363231353930").strip()
 MSG91_TOKEN_AUTH = os.getenv("MSG91_TOKEN_AUTH", "58573Tb4WhqmiO6ae192dfp1").strip()

MSG91_SEND_OTP_URL = "https://api.msg91.com/api/v5/widget/sendOtp"
MSG91_VERIFY_OTP_URL = "https://api.msg91.com/api/v5/widget/verifyOtp"

# Set True so any entered valid number can receive an OTP & auto-register on verify
ALLOW_AUTO_REGISTER = os.getenv("ALLOW_AUTO_REGISTER", "true").lower() == "true"


class WidgetSendOtpInput(BaseModel):
    phone: str


class WidgetVerifyOtpInput(BaseModel):
    phone: str
    req_id: str
    otp: str


def normalize_phone_candidates(raw_phone: str) -> tuple[str, list[str]]:
    """
    Returns (e164_no_plus_for_msg91, lookup_variants_for_db).
    Example: '9876543210' -> ('919876543210', ['919876543210', '9876543210', '+919876543210'])
    """
    digits = re.sub(r"\D", "", raw_phone or "")
    if len(digits) == 10:
        intl = f"91{digits}"
    elif len(digits) == 12 and digits.startswith("91"):
        intl = digits
    else:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid 10-digit mobile number.",
        )

    ten_digit = intl[2:]
    candidates = list(dict.fromkeys([intl, ten_digit, f"+{intl}"]))
    return intl, candidates


async def find_registered_user(candidates: list[str]) -> Optional[dict]:
    return await db.users.find_one({"phone": {"$in": candidates}})


def serialize_user(doc: dict) -> dict:
    user = User.from_mongo(doc)
    return {
        "id": user.id,
        "phone": user.phone,
        "email": user.email,
        "name": user.name,
        "is_active": user.is_active,
        "is_admin": user.is_admin,
        "created_at": user.created_at,
    }


def build_msg91_request(extra_body: dict) -> tuple[dict, dict]:
    if not MSG91_WIDGET_ID or (not MSG91_AUTH_KEY and not MSG91_TOKEN_AUTH):
        raise HTTPException(
            status_code=500,
            detail="MSG91 credentials are not configured on the server.",
        )

    headers = {
        "content-type": "application/json",
        "accept": "application/json",
    }
    body: dict = {
        "widgetId": MSG91_WIDGET_ID,
        **extra_body,
    }

    # Prefer authkey header for backend-to-backend requests; fallback to tokenAuth
    if MSG91_AUTH_KEY:
        headers["authkey"] = MSG91_AUTH_KEY
    elif MSG91_TOKEN_AUTH:
        body["tokenAuth"] = MSG91_TOKEN_AUTH

    return headers, body


def parse_json_safe(resp: httpx.Response) -> dict:
    try:
        return resp.json() if resp.content else {}
    except ValueError:
        return {"message": resp.text}


def extract_req_id(data: dict) -> Optional[str]:
    for key in ("reqId", "requestId", "message"):
        val = data.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()
    nested = data.get("data")
    if isinstance(nested, dict):
        for key in ("reqId", "requestId", "message"):
            val = nested.get(key)
            if isinstance(val, str) and val.strip():
                return val.strip()
    return None


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await ensure_indexes()
    except Exception as e:
        logger.warning(f"Index creation warning: {e}")
    await run_seed()
    logger.info(
        "SUNSU API started and seeded | MSG91 widget=%s authkey=%s tokenAuth=%s",
        MSG91_WIDGET_ID or "MISSING",
        "SET" if MSG91_AUTH_KEY else "MISSING",
        "SET" if MSG91_TOKEN_AUTH else "MISSING",
    )

    yield

    client.close()


app = FastAPI(title="SUNSU API", lifespan=lifespan)

os.makedirs("assets", exist_ok=True)
app.mount("/assets", StaticFiles(directory="assets"), name="assets")

api_router = APIRouter(prefix="/api")
otp_router = APIRouter(prefix="/auth", tags=["auth-otp"])


@api_router.get("/")
async def root():
    return {"message": "SUNSU API", "status": "ok"}


@api_router.get("/health")
async def health():
    return {"status": "healthy"}


@otp_router.post("/send-otp")
async def send_otp(payload: WidgetSendOtpInput):
    intl_phone, candidates = normalize_phone_candidates(payload.phone)
    user_doc = await find_registered_user(candidates)

    if not user_doc and not ALLOW_AUTO_REGISTER:
        raise HTTPException(
            status_code=404,
            detail="This mobile number is not registered.",
        )

    if user_doc and not user_doc.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account disabled.")

    headers, json_body = build_msg91_request({"identifier": intl_phone})

    try:
        async with httpx.AsyncClient(timeout=15.0) as http_client:
            resp = await http_client.post(
                MSG91_SEND_OTP_URL,
                headers=headers,
                json=json_body,
            )
    except httpx.RequestError as exc:
        logger.error(f"MSG91 sendOtp network error: {exc}")
        raise HTTPException(status_code=502, detail="Unable to reach OTP service.")

    data = parse_json_safe(resp)
    logger.info(f"MSG91 sendOtp status={resp.status_code} response={data}")

    if resp.status_code >= 400 or data.get("type") != "success":
        detail_msg = (
            data.get("message")
            or data.get("errors")
            or "Failed to send OTP."
        )
        raise HTTPException(
            status_code=400,
            detail=str(detail_msg),
        )

    req_id = extract_req_id(data)
    if not req_id:
        logger.warning(f"MSG91 sendOtp missing reqId: {data}")
        raise HTTPException(status_code=502, detail="OTP request ID not returned.")

    return {
        "success": True,
        "message": "OTP sent successfully.",
        "phone": intl_phone,
        "req_id": req_id,
    }


@otp_router.post("/verify-otp-login")
async def verify_otp_login(payload: WidgetVerifyOtpInput):
    intl_phone, candidates = normalize_phone_candidates(payload.phone)
    otp_clean = (payload.otp or "").strip()
    req_id_clean = (payload.req_id or "").strip()

    if not otp_clean or not req_id_clean:
        raise HTTPException(status_code=400, detail="req_id and OTP are required.")

    headers, json_body = build_msg91_request(
        {
            "reqId": req_id_clean,
            "otp": otp_clean,
        }
    )

    try:
        async with httpx.AsyncClient(timeout=15.0) as http_client:
            resp = await http_client.post(
                MSG91_VERIFY_OTP_URL,
                headers=headers,
                json=json_body,
            )
    except httpx.RequestError as exc:
        logger.error(f"MSG91 verifyOtp network error: {exc}")
        raise HTTPException(status_code=502, detail="Unable to reach OTP service.")

    data = parse_json_safe(resp)
    logger.info(f"MSG91 verifyOtp status={resp.status_code} response={data}")

    if resp.status_code >= 400 or data.get("type") != "success":
        raise HTTPException(
            status_code=401,
            detail=str(data.get("message") or "Invalid or expired OTP."),
        )

    user_doc = await find_registered_user(candidates)
    if not user_doc and ALLOW_AUTO_REGISTER:
        new_user = User(phone=intl_phone)
        insert_res = await db.users.insert_one(new_user.to_mongo())
        user_doc = await db.users.find_one({"_id": insert_res.inserted_id})

    if not user_doc:
        raise HTTPException(
            status_code=404,
            detail="This mobile number is not registered.",
        )

    if not user_doc.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account disabled.")

    user_id = str(user_doc["_id"])
    is_admin = bool(user_doc.get("is_admin", False))
    access_token = create_token(user_id=user_id, is_admin=is_admin)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": serialize_user(user_doc),
    }


app.include_router(api_router)
app.include_router(otp_router, prefix="/api")
app.include_router(auth_router.router, prefix="/api")
app.include_router(catalog_router.router, prefix="/api")
app.include_router(cart_router.router, prefix="/api")
app.include_router(commerce_router.router, prefix="/api")
app.include_router(orders_router.router, prefix="/api")
app.include_router(admin_router.router, prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)