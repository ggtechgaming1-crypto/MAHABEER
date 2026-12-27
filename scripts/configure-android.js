const fs = require('fs');
const path = require('path');

const manifestPath = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let xml = fs.readFileSync(manifestPath, 'utf8');
  // Add hardwareAccelerated + largeHeap on <application>
  if (!xml.includes('android:largeHeap')) {
    xml = xml.replace('<application', '<application android:hardwareAccelerated="true" android:largeHeap="true"');
  }
  // Lock MainActivity to sensorLandscape for action-RPG controls
  if (!xml.includes('android:screenOrientation')) {
    xml = xml.replace(
      'android:name=".MainActivity"',
      'android:name=".MainActivity"\n            android:screenOrientation="sensorLandscape"'
    );
  }
  fs.writeFileSync(manifestPath, xml, 'utf8');
  console.log('Patched AndroidManifest.xml (landscape + hardwareAccelerated + largeHeap)');
}

// Patch MainActivity.java for sticky immersive fullscreen + keep screen on + autoplay audio
const mainActDir = path.join('android', 'app', 'src', 'main', 'java', 'com', 'mahaveer', 'lastguardian');
const mainActPath = path.join(mainActDir, 'MainActivity.java');
if (fs.existsSync(mainActPath)) {
  const javaCode = `package com.mahaveer.lastguardian;

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        hideSystemUI();
    }

    @Override
    public void onStart() {
        super.onStart();
        try {
            WebView wv = getBridge().getWebView();
            if (wv != null) {
                WebSettings s = wv.getSettings();
                s.setMediaPlaybackRequiresUserGesture(false);
                s.setDomStorageEnabled(true);
                s.setAllowFileAccess(true);
            }
        } catch (Exception ignored) {}
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUI();
    }

    private void hideSystemUI() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            android.view.WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) {
                bars.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(android.view.WindowInsets.Type.systemBars());
                return;
            }
        }
        View decorView = getWindow().getDecorView();
        decorView.setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }
}
`;
  fs.writeFileSync(mainActPath, javaCode, 'utf8');
  console.log('Patched MainActivity.java (immersive fullscreen + notch edge-to-edge + keepScreenOn)');
}

// Copy crisp Mahaveer launcher icons into Android mipmap folders
const mipmaps = {
  'mipmap-mdpi': 'icon-48.png',
  'mipmap-hdpi': 'icon-72.png',
  'mipmap-xhdpi': 'icon-96.png',
  'mipmap-xxhdpi': 'icon-144.png',
  'mipmap-xxxhdpi': 'icon-192.png'
};
for (const [folder, iconFile] of Object.entries(mipmaps)) {
  const srcIcon = path.join('assets', iconFile);
  const destDir = path.join('android', 'app', 'src', 'main', 'res', folder);
  if (fs.existsSync(srcIcon) && fs.existsSync(destDir)) {
    fs.copyFileSync(srcIcon, path.join(destDir, 'ic_launcher.png'));
    fs.copyFileSync(srcIcon, path.join(destDir, 'ic_launcher_round.png'));
    fs.copyFileSync(srcIcon, path.join(destDir, 'ic_launcher_foreground.png'));
  }
}
console.log('Installed Mahaveer Android launcher icons.');
