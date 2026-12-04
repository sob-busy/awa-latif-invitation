import importlib
for m in ("playwright", "selenium", "pyppeteer"):
    try:
        importlib.import_module(m)
        print(m, "OK")
    except Exception as e:
        print(m, "absent")
