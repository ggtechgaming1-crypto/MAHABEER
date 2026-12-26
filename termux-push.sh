#!/data/data/com.termux/files/usr/bin/bash
set -e

echo "=== Mahaveer APK -> GitHub Auto-Push (Termux) ==="
if ! command -v git >/dev/null 2>&1; then
  echo "Installing git..."
  pkg update -y && pkg install -y git
fi

read -p "GitHub Repo URL paste karein (e.g. https://github.com/USERNAME/mahaveer-game.git): " REPO_URL
if [ -z "$REPO_URL" ]; then
  echo "Error: Repo URL khaali nahi ho sakta."
  exit 1
fi

git init
git branch -M main
git add .
git commit -m "Mahaveer v10: Sculpted Naga Boss, Optimized Mobile, GitHub APK Auto-Build" || true
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"
git push -u origin main --force

echo ""
echo "DONE! Ab GitHub repo ke 'Actions' tab me jaiye -> APK build apne aap start ho gaya hoga!"
echo "Build complete hone par 'Mahaveer-The-Last-Guardian-v10-APK' download karke install kar lein."
