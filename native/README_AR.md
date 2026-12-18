# تحويل Mr.Bean إلى تطبيق هاتف (Android / iOS) مع إشعارات القرب والتطبيق مغلق

تم تجهيز المشروع للعمل مع **Capacitor** لكي يرسل إشعارات القرب **حتى والتطبيق مغلق بالكامل** باستخدام الـ **Geofencing** الحقيقي على نظام التشغيل لإحداثيات الفرعين الفعلية:

- **فرع شارع 8 آذار:** `35.5171084, 35.7749183`
- **فرع الكورنيش الجنوبي:** `35.5020721, 35.7804396`

## 1) المتطلبات على جهازك
- **Node.js** (إصدار 20 أو أحدث)
- لبناء **Android APK**: برنامج **Android Studio**
- لبناء **iOS**: جهاز **Mac** مع برنامج **Xcode**

## 2) خطوات الإنشاء (Android)
حمّل ملفات المشروع على جهازك وافتح الطرفية (Terminal) داخل مجلد المشروع ثم نفّذ:

```bash
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
```

### تفعيل إضافة الـ Geofencing على Android
1. افتح ملف `android/app/build.gradle` وأضف التبعية التالية داخل قسم `dependencies`:
   ```gradle
   implementation 'com.google.android.gms:play-services-location:21.3.0'
   ```
2. انسخ الملفين التاليين إلى `android/app/src/main/java/sy/mrbean/latakia/`:
   - `native/android/MrBeanGeofencePlugin.kt`
   - `native/android/MrBeanGeofenceReceiver.kt`
3. سجّل الإضافة في `MainActivity.java` (أو `MainActivity.kt`):
   ```java
   import sy.mrbean.latakia.MrBeanGeofencePlugin;

   public class MainActivity extends BridgeActivity {
     @Override
     public void onCreate(Bundle savedInstanceState) {
       registerPlugin(MrBeanGeofencePlugin.class);
       super.onCreate(savedInstanceState);
     }
   }
   ```
4. انسخ الصلاحيات والـ `<receiver>` من ملف `native/android/AndroidManifest.permissions.xml` إلى `android/app/src/main/AndroidManifest.xml`.
5. افتح المشروع داخل Android Studio لبناء الـ APK وتثبيته على الهاتف:
   ```bash
   npx cap open android
   ```
   ثم من القائمة العلوية: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## 3) خطوات الإنشاء (iOS — على Mac فقط)
```bash
npm install @capacitor/ios
npx cap add ios
npx cap sync ios
```
1. أضف مفاتيح الصلاحيات من ملف `native/ios/Info.plist.keys.xml` إلى `ios/App/App/Info.plist`.
2. نفّذ `npx cap open ios`، واضبط **Signing & Capabilities** في Xcode ثم ثبّت التطبيق على الآيفون أو ارفعه إلى TestFlight / App Store.

## ملاحظة عند تحديث التصميم أو القائمة مستقبلاً
بعد أي تعديل على كود الواجهة:
```bash
npm run build
npx cap sync
```
