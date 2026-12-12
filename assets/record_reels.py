from __future__ import annotations
import subprocess, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'assets'/'videos'
FFMPEG='ffmpeg'

def record(page, url, output, actions=None):
    frames=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        context=browser.new_context(viewport={'width':1280,'height':720},device_scale_factor=1,record_video_dir=str(OUT/'raw'),record_video_size={'width':1280,'height':720})
        page=context.new_page();page.goto(url,wait_until='networkidle',timeout=45000);page.wait_for_timeout(1800)
        if actions: actions(page)
        page.wait_for_timeout(4000)
        video=page.video
        context.close();browser.close()
        raw=Path(video.path())
    proc=subprocess.run([FFMPEG,'-y','-i',str(raw),'-an','-vf','scale=1280:720:flags=lanczos,fps=30','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart','-crf','20',str(output)],capture_output=True,text=True)
    if proc.returncode: raise RuntimeError(proc.stderr[-2500:])
    raw.unlink(missing_ok=True)

def kronos_actions(page):
    page.locator('.chip').nth(2).click();page.wait_for_timeout(900)
    page.locator('.view').nth(1).click();page.wait_for_timeout(900)
    page.locator('.view').nth(3).click()

OUT.mkdir(parents=True,exist_ok=True)
record(None,'http://127.0.0.1:8765/motion-demo/','assets/videos/vortex_3d_reveal.mp4')
record(None,'http://127.0.0.1:8765/kronos-audio/','assets/videos/kronos_3d_commercial.mp4',kronos_actions)
