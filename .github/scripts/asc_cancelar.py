"""Só CANCELA envios na Apple (pedido do Adauto, 06/12/2026: "cancele o envio teste, vamos mandar depois").
Não envia, não troca build, não lança, não expira build e não mexe no grupo interno do TestFlight.

1) App Store: envio pra revisão em espera/revisão → canceled (a versão volta pra preparo).
2) TestFlight externo: tenta apagar a revisão beta em espera; e tira os builds dos grupos EXTERNOS
   (os testadores de fora deixam de receber; o grupo interno continua com tudo).
Uso: python asc_cancelar.py <app_id>
"""
import os, sys, time
import jwt, requests

API = "https://api.appstoreconnect.apple.com/v1"
APP_ID = sys.argv[1]
S = requests.Session()


def token():
    key = (os.environ.get("ASC_KEY_P8") or "").strip()
    if not key and os.environ.get("ASC_KEY_P8_B64"):
        import base64
        key = base64.b64decode(os.environ["ASC_KEY_P8_B64"]).decode().strip()
    key += "\n"
    now = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                      key, algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})


def call(method, path, ok=False, **kw):
    S.headers["Authorization"] = "Bearer " + token()
    r = S.request(method, API + path, timeout=120, **kw)
    if r.status_code >= 400:
        print(f"::{'warning' if ok else 'error'}::{method} {path} -> {r.status_code} {r.text[:800]}")
        if ok:
            return None
        r.raise_for_status()
    return r.json() if r.text else {}


# 1) App Store
for sb in call("GET", "/reviewSubmissions", params={"filter[app]": APP_ID, "filter[platform]": "IOS", "limit": 10})["data"]:
    st = sb["attributes"]["state"]
    if st in ("WAITING_FOR_REVIEW", "IN_REVIEW", "UNRESOLVED_ISSUES", "READY_FOR_REVIEW"):
        call("PATCH", f"/reviewSubmissions/{sb['id']}", json={"data": {"type": "reviewSubmissions", "id": sb["id"], "attributes": {"canceled": True}}})
        print("APP STORE: envio", sb["id"], "CANCELADO (estava", st + ")")
time.sleep(30)
for v in call("GET", f"/apps/{APP_ID}/appStoreVersions", params={"filter[platform]": "IOS", "limit": 4})["data"]:
    print("versão", v["attributes"]["versionString"], v["attributes"]["appStoreState"], v["attributes"].get("releaseType"))

# 2) TestFlight externo
externos = [g for g in call("GET", f"/apps/{APP_ID}/betaGroups", params={"limit": 50})["data"] if not g["attributes"].get("isInternalGroup")]
for b in call("GET", "/builds", params={"filter[app]": APP_ID, "sort": "-uploadedDate", "limit": 4})["data"]:
    n = b["attributes"]["version"]
    rs = call("GET", f"/builds/{b['id']}/betaAppReviewSubmission", ok=True)
    d = (rs or {}).get("data")
    st = d["attributes"].get("betaReviewState") if d else None
    print("build", n, "revisão beta:", st)
    if st in ("WAITING_FOR_REVIEW", "IN_REVIEW"):
        if call("DELETE", f"/betaAppReviewSubmissions/{d['id']}", ok=True) is not None:
            print("TESTFLIGHT: revisão beta do build", n, "CANCELADA")
    if n not in ("761", "785"):
        continue
    for g in externos:
        tem = any(x["id"] == b["id"] for x in (call("GET", f"/betaGroups/{g['id']}/relationships/builds", ok=True, params={"limit": 200}) or {}).get("data", []))
        if tem and call("DELETE", f"/betaGroups/{g['id']}/relationships/builds", ok=True, json={"data": [{"type": "builds", "id": b["id"]}]}) is not None:
            print("TESTFLIGHT: build", n, "tirado do grupo externo", g["attributes"].get("name"))
for b in call("GET", "/builds", params={"filter[app]": APP_ID, "sort": "-uploadedDate", "limit": 3})["data"]:
    bd = call("GET", f"/builds/{b['id']}/buildBetaDetail", ok=True)
    if bd and bd.get("data"):
        print("build", b["attributes"]["version"], "TestFlight:", bd["data"]["attributes"].get("internalBuildState"), "/", bd["data"]["attributes"].get("externalBuildState"))
