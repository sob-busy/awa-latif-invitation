import importlib
for m in ("numpy", "scipy", "soundfile"):
    try:
        mod = importlib.import_module(m)
        print(m, getattr(mod, "__version__", "OK"))
    except Exception:
        print(m, "absent")
