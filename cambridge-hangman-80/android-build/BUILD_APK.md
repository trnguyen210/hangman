# Hướng dẫn đóng gói ứng dụng thành file Android APK

Ứng dụng **Cambridge Hangman 80** đã được cấu hình sẵn ở hai chế độ để chạy mượt mà trên điện thoại Android (ngoại tuyến 100%, toàn bộ 1.600 từ vựng Cambridge nằm sẵn trong gói ứng dụng và tự động lưu tiến trình trên máy):

## Cách 1: Cài đặt trực tiếp lên Android (PWA — không cần máy tính)
1. Mở đường dẫn ứng dụng trên trình duyệt **Chrome** trên điện thoại Android.
2. Nhấn nút **Cài ứng dụng lên máy** ở màn hình chính hoặc trong mục **Tiến trình & APK**.
3. Ứng dụng sẽ xuất hiện ngoài màn hình chính như app gốc, mở toàn màn hình không thanh địa chỉ và chạy ngoại tuyến hoàn toàn.

## Cách 2: Biên dịch file `.apk` gốc bằng Capacitor + Android Studio
Yêu cầu máy tính cài sẵn **Node.js (v18+)** và **Android Studio / JDK 17**.

```bash
# 1. Cài đặt các gói phụ thuộc
npm install

# 2. Cài Capacitor cho Android
npm install @capacitor/core @capacitor/cli @capacitor/android

# 3. Đóng gói bản build web vào thư mục dist/
npm run build

# 4. Tạo thư mục dự án Android và đồng bộ mã nguồn
npx cap add android
npx cap sync android

# 5. Biên dịch file APK cài đặt (Debug APK)
cd android
./gradlew assembleDebug
```

File APK đầu ra nằm tại:
`android/app/build/outputs/apk/debug/app-debug.apk`

Để ký file Release APK phát hành lên CH Play, mở thư mục `android/` trong Android Studio (`npx cap open android`) → chọn **Build → Generate Signed Bundle / APK**.
