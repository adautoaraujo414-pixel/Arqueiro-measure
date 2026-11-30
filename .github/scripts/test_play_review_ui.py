"""Exercise the Play paywall on the isolated .teste package; never use production credentials."""
import hashlib
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

FIXTURE = "a1" * 18
PACKAGE = "br.com.arque.measure.teste"
ENTRY = ("Acesso para revisão", "Reviewer access", "Acceso para revisión")
CONTINUE = ("Entrar", "Continue", "Continuar")
ERROR = ("Código inválido", "Invalid code", "Código no válido")
BILLING = ("Já assino · restaurar assinatura", "Already subscribed · restore subscription")
LIBRARY = ("Clientes", "Clients", "Projetos", "Projects", "Começar agora", "Start now")
REPORT = Path("app/build/reports/play-review")

def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=30)

def nodes():
    adb("shell", "uiautomator", "dump", "/sdcard/play-review.xml")
    return list(ET.fromstring(adb("exec-out", "cat", "/sdcard/play-review.xml")).iter("node"))

def labels(node):
    return (node.get("text"), node.get("content-desc"))

def locate(names=(), edit=False, scroll=False, timeout=35, contains=False):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        for node in nodes():
            if (edit and node.get("class") == "android.widget.EditText") or any(
                (name.casefold() in (label or "").casefold()) if contains else (name == label)
                for name in names for label in labels(node)
            ):
                return node
        if scroll:
            sizes = re.findall(rb"(\d+)x(\d+)", adb("shell", "wm", "size"))
            width, height = map(int, sizes[-1])
            adb("shell", "input", "swipe", str(width // 2), str(height * 4 // 5),
                str(width // 2), str(height // 3), "330")
    raise AssertionError(f"Missing expected UI: {names or 'password field'}")

def tap(node):
    left, top, right, bottom = map(int, re.findall(r"\d+", node.get("bounds", "")))
    adb("shell", "input", "tap", str((left + right) // 2), str((top + bottom) // 2))

def code(value):
    tap(locate(edit=True))
    adb("shell", "input", "text", value)
    adb("shell", "input", "keyevent", "KEYCODE_BACK")
    tap(locate(CONTINUE))

def launch():
    text = adb("shell", "am", "start", "-W", "-n", PACKAGE + "/br.com.arque.measure.MainActivity")
    assert b"Status: ok" in text, text.decode(errors="replace")

def main():
    apk, = Path("app/build/outputs/apk/play/debug").glob("*.apk")
    adb("install", str(apk))
    adb("shell", "pm", "clear", PACKAGE)
    launch()
    locate(("restaurar assinatura", "restore subscription", "restaurar suscrip"), scroll=True, contains=True)
    tap(locate(ENTRY, scroll=True))
    code("wrong")
    locate(ERROR)
    adb("shell", "input", "keyevent", "KEYCODE_BACK")
    tap(locate(ENTRY, scroll=True))
    code(FIXTURE)
    locate(LIBRARY)
    adb("shell", "am", "force-stop", PACKAGE)
    launch()
    locate(("restaurar assinatura", "restore subscription", "restaurar suscrip"), scroll=True, contains=True)
    tap(locate(ENTRY, scroll=True))
    code(FIXTURE)
    locate(LIBRARY)
    REPORT.mkdir(parents=True, exist_ok=True)
    (REPORT / "result.txt").write_text(
        "Clean Play test install: test code rejected when invalid, accepted when correct; "
        "library opened without purchase, restart restored paywall, same code worked again.\n"
    )

if __name__ == "__main__":
    if sys.argv[1:] == ["--fixture"]:
        source = Path("app/src/main/java/br/com/arque/measure/license/PlayReviewAccess.kt")
        s, count = re.subn(
            r'(private const val REVIEW_SHA256 = ")[a-f0-9]{64}(")',
            lambda m: m[1] + hashlib.sha256(FIXTURE.encode()).hexdigest() + m[2],
            source.read_text(),
        )
        assert count == 1
        source.write_text(s)
    else:
        try:
            main()
        except Exception:
            REPORT.mkdir(parents=True, exist_ok=True)
            for name, args in {
                "failed-window.png": ("exec-out", "screencap", "-p"),
                "failed-window.xml": ("exec-out", "cat", "/sdcard/play-review.xml"),
                "android-errors.txt": ("logcat", "-d", "-s", "AndroidRuntime:E"),
            }.items():
                try:
                    (REPORT / name).write_bytes(adb(*args))
                except Exception:
                    pass
            raise
