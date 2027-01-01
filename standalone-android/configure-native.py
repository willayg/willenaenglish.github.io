from pathlib import Path
from PIL import Image
p=Path('android/app/src/main')
icon=Image.open('www/students/phonics-genius/app-icon-512.png').convert('RGBA')
for name,size in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
 d=p/'res'/('mipmap-'+name)
 for f in ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png']:
  icon.resize((size if f!='ic_launcher_foreground.png' else size*2,)*2,Image.Resampling.LANCZOS).save(d/f)
# Keep a locally stored app; no Android backup/export of child profiles.
manifest=p/'AndroidManifest.xml';s=manifest.read_text().replace('android:allowBackup="true"','android:allowBackup="false"');manifest.write_text(s)
java=p/'java/com/willena/phonicsgenius/preview/MainActivity.java'
java.write_text('''package com.willena.phonicsgenius.preview;
import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle state) { super.onCreate(state); immersive(); }
 @Override public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if(focus) immersive(); }
 private void immersive() {
  WindowCompat.setDecorFitsSystemWindows(getWindow(),false);
  WindowInsetsControllerCompat c=WindowCompat.getInsetsController(getWindow(),getWindow().getDecorView());
  c.hide(WindowInsetsCompat.Type.systemBars());
  c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
 }
}
''')
