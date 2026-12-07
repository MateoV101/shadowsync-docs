import os
import shutil


def on_post_build(config, **kwargs):
    lunr = os.path.join(config["site_dir"], "assets", "javascripts", "lunr")
    shutil.rmtree(os.path.join(lunr, "min"), ignore_errors=True)
    for name in ("tinyseg.js", "wordcut.js"):
        path = os.path.join(lunr, name)
        if os.path.exists(path):
            os.remove(path)
    if os.path.isdir(lunr) and not os.listdir(lunr):
        os.rmdir(lunr)
