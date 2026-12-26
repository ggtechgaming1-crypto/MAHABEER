# The Last Guardian • महावीर (GitHub Actions Auto-APK Repo)

Push this repository to GitHub from Termux and GitHub Actions will **automatically build** the offline Android APK (`Mahaveer-The-Last-Guardian-v10.apk`) with:
- Landscape fullscreen immersive mode (`sensorLandscape`, notch edge-to-edge, screen stays awake)
- Hardware-accelerated WebGL + `largeHeap`
- Custom Mahaveer app launcher icon
- Complete offline game (Chapters 1–11, sculpted Naga enemies & Boss महानाग वासुकि, 4-panel opening prologue, mobile thermal optimizations)

## Termux se Push karne ke Steps
```bash
pkg install -y git unzip
unzip Mahaveer-v10-GitHub-APK-Ready.zip -d mahaveer-apk
cd mahaveer-apk
bash termux-push.sh
```
Push hone ke baad GitHub repo ke **Actions** tab me **Build Mahaveer Android APK** apne aap start ho jayega. ~3–5 minute me **Artifacts** se `Mahaveer-The-Last-Guardian-v10-APK` download karke phone me install kar lein!
