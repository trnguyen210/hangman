import type { UILang } from './types';

export interface Strings {
  appSubtitle: string;
  startPlaying: string;
  continuePlaying: string;
  tabPlay: string;
  tabLevels: string;
  tabNotebook: string;
  tabProfile: string;
  levelLabel: string;
  wordLabel: string;
  scoreLabel: string;
  streakLabel: string;
  completedLabel: string;
  livesLabel: string;
  accuracyLabel: string;
  bestStreakLabel: string;
  studyDaysLabel: string;
  cambridgeSource: string;
  examplePrefix: string;
  promptStart: string;
  promptWon: string;
  promptLost: string;
  promptNeedFinish: string;
  hintBtn: string;
  listenBtn: string;
  bookmarkBtn: string;
  bookmarkedBtn: string;
  restartWord: string;
  nextWord: string;
  nextLevel: string;
  openCambridge: string;
  levelsTitle: string;
  levelsSubtitle: string;
  allStages: string;
  wordsCountUnit: string;
  unlockHint: string;
  notebookTitle: string;
  missedWordsTab: string;
  savedWordsTab: string;
  noMissedWords: string;
  noSavedWords: string;
  practiceWord: string;
  removeItem: string;
  profileTitle: string;
  learnerName: string;
  saveName: string;
  autoSaveNote: string;
  lastSaved: string;
  preferencesTitle: string;
  soundEffects: string;
  autoPronounce: string;
  interfaceLang: string;
  backupTitle: string;
  exportBackup: string;
  importBackup: string;
  resetProgress: string;
  resetConfirmTitle: string;
  resetConfirmDesc: string;
  confirmResetBtn: string;
  cancelBtn: string;
  apkTitle: string;
  apkDesc: string;
  installAndroidApp: string;
  openApkGuide: string;
  apkGuideTitle: string;
  apkGuideClose: string;
  pauseTitle: string;
  resumeBtn: string;
  backToTitle: string;
  levelClearTitle: string;
  levelClearDesc: string;
  allClearTitle: string;
  allClearDesc: string;
  offlineBanner: string;
  controlsHint: string;
  mistakesUnit: string;
  backupSuccess: string;
  importSuccess: string;
  importErrorPrefix: string;
}

const VI: Strings = {
  appSubtitle: 'Thử thách từ vựng Cambridge · 80 vòng · 20 từ/vòng',
  startPlaying: 'Bắt đầu chơi',
  continuePlaying: 'Tiếp tục hành trình',
  tabPlay: 'Chơi',
  tabLevels: '80 Vòng',
  tabNotebook: 'Sổ từ',
  tabProfile: 'Tiến trình & APK',
  levelLabel: 'Vòng',
  wordLabel: 'Từ',
  scoreLabel: 'Điểm',
  streakLabel: 'Chuỗi',
  completedLabel: 'Hoàn thành',
  livesLabel: 'Lượt sai còn lại',
  accuracyLabel: 'Độ chính xác',
  bestStreakLabel: 'Chuỗi cao nhất',
  studyDaysLabel: 'Ngày học',
  cambridgeSource: 'Định nghĩa theo Từ điển Cambridge',
  examplePrefix: 'Ví dụ:',
  promptStart: 'Chọn chữ cái bên dưới hoặc gõ A–Z để đoán từ.',
  promptWon: 'Xuất sắc! Bạn đã giải đúng từ này.',
  promptLost: 'Hết lượt! Đáp án đúng là:',
  promptNeedFinish: 'Hãy hoàn thành từ hiện tại trước khi chuyển tiếp.',
  hintBtn: 'Gợi ý (-2đ)',
  listenBtn: 'Phát âm',
  bookmarkBtn: 'Lưu từ',
  bookmarkedBtn: 'Đã lưu',
  restartWord: 'Chơi lại từ này',
  nextWord: 'Từ tiếp theo',
  nextLevel: 'Mở vòng tiếp theo',
  openCambridge: 'Tra Từ điển Cambridge',
  levelsTitle: 'Bản đồ 80 vòng Cambridge',
  levelsSubtitle: 'Hoàn thành đủ 20 từ mỗi vòng để mở khóa vòng tiếp theo.',
  allStages: 'Tất cả',
  wordsCountUnit: 'từ',
  unlockHint: 'Hoàn thành vòng trước (20/20 từ) để mở khóa',
  notebookTitle: 'Sổ tay ôn tập từ vựng',
  missedWordsTab: 'Từ hay sai',
  savedWordsTab: 'Từ đã lưu',
  noMissedWords: 'Tuyệt vời! Bạn chưa có từ nào bị đoán sai.',
  noSavedWords: 'Nhấn "Lưu từ" trong lúc chơi để lưu từ khó vào đây.',
  practiceWord: 'Luyện lại',
  removeItem: 'Xóa',
  profileTitle: 'Hồ sơ & Lưu tiến trình',
  learnerName: 'Tên người chơi',
  saveName: 'Lưu tên',
  autoSaveNote: 'Mọi chữ cái đã đoán, điểm số, chuỗi thắng và vòng đã mở đều tự động lưu trên máy.',
  lastSaved: 'Lưu lần cuối:',
  preferencesTitle: 'Tùy chọn học tập',
  soundEffects: 'Âm thanh phản hồi',
  autoPronounce: 'Tự đọc từ khi giải xong',
  interfaceLang: 'Ngôn ngữ giao diện',
  backupTitle: 'Sao lưu & Khôi phục dữ liệu',
  exportBackup: 'Tải bản sao lưu (.json)',
  importBackup: 'Nhập bản sao lưu',
  resetProgress: 'Đặt lại toàn bộ tiến trình',
  resetConfirmTitle: 'Xóa toàn bộ tiến trình?',
  resetConfirmDesc: 'Thao tác này sẽ đưa bạn về Vòng 01 với 0 điểm. Hãy tải bản sao lưu trước nếu muốn giữ lại dữ liệu.',
  confirmResetBtn: 'Xác nhận đặt lại',
  cancelBtn: 'Hủy',
  apkTitle: 'Cài đặt trên Android & Đóng gói APK',
  apkDesc: 'Ứng dụng hỗ trợ chạy ngoại tuyến 100% (1.600 từ sẵn trong máy), cài trực tiếp lên màn hình chính Android hoặc biên dịch thành file .APK bằng Capacitor.',
  installAndroidApp: 'Cài ứng dụng lên máy',
  openApkGuide: 'Xem hướng dẫn xuất file APK',
  apkGuideTitle: 'Hướng dẫn đóng gói file Android APK',
  apkGuideClose: 'Đóng hướng dẫn',
  pauseTitle: 'Tạm dừng',
  resumeBtn: 'Tiếp tục chơi',
  backToTitle: 'Về màn hình chính',
  levelClearTitle: 'Hoàn thành vòng chơi!',
  levelClearDesc: 'Bạn đã chinh phục đủ 20/20 từ vựng Cambridge của vòng này và mở khóa vòng kế tiếp.',
  allClearTitle: 'Chinh phục 80/80 vòng Cambridge!',
  allClearDesc: 'Xin chúc mừng! Bạn đã hoàn thành trọn vẹn 1.600 từ vựng từ A2 đến C2.',
  offlineBanner: 'Chế độ ngoại tuyến — Toàn bộ 1.600 từ và tiến trình vẫn hoạt động bình thường.',
  controlsHint: 'Phím A–Z Đoán chữ · Enter Chuyển từ · Esc Tạm dừng',
  mistakesUnit: 'lần sai',
  backupSuccess: 'Đã tải xuống tệp sao lưu tiến trình (.json).',
  importSuccess: 'Khôi phục tiến trình thành công!',
  importErrorPrefix: 'Không thể nhập tệp:',
};

const EN: Strings = {
  appSubtitle: 'Cambridge Vocabulary Challenge · 80 Levels · 20 Words/Level',
  startPlaying: 'Start Playing',
  continuePlaying: 'Continue Journey',
  tabPlay: 'Play',
  tabLevels: '80 Levels',
  tabNotebook: 'Notebook',
  tabProfile: 'Progress & APK',
  levelLabel: 'Level',
  wordLabel: 'Word',
  scoreLabel: 'Score',
  streakLabel: 'Streak',
  completedLabel: 'Completed',
  livesLabel: 'Tries left',
  accuracyLabel: 'Accuracy',
  bestStreakLabel: 'Best streak',
  studyDaysLabel: 'Study days',
  cambridgeSource: 'Cambridge Dictionary Definition',
  examplePrefix: 'Example:',
  promptStart: 'Tap a letter below or press A–Z on your keyboard to guess.',
  promptWon: 'Well done! Word solved.',
  promptLost: 'Out of tries! Answer:',
  promptNeedFinish: 'Finish the current word before advancing.',
  hintBtn: 'Hint (-2 pts)',
  listenBtn: 'Pronounce',
  bookmarkBtn: 'Save word',
  bookmarkedBtn: 'Saved',
  restartWord: 'Restart Word',
  nextWord: 'Next Word',
  nextLevel: 'Unlock Next Level',
  openCambridge: 'Cambridge Dictionary',
  levelsTitle: '80-Level Cambridge Map',
  levelsSubtitle: 'Complete all 20 words in a level to unlock the next stage.',
  allStages: 'All',
  wordsCountUnit: 'words',
  unlockHint: 'Finish the previous level (20/20 words) to unlock',
  notebookTitle: 'Vocabulary Review Notebook',
  missedWordsTab: 'Missed Words',
  savedWordsTab: 'Saved Words',
  noMissedWords: 'Clean record! No missed words to review yet.',
  noSavedWords: 'Tap "Save word" during play to bookmark tricky terms here.',
  practiceWord: 'Practice',
  removeItem: 'Remove',
  profileTitle: 'Learner Profile & Saved Progress',
  learnerName: 'Player Name',
  saveName: 'Save Name',
  autoSaveNote: 'Every guessed letter, score, streak, and unlocked level saves automatically on this device.',
  lastSaved: 'Last saved:',
  preferencesTitle: 'Study Preferences',
  soundEffects: 'Sound effects',
  autoPronounce: 'Auto-pronounce solved words',
  interfaceLang: 'Interface language',
  backupTitle: 'Backup & Restore Progress',
  exportBackup: 'Download Backup (.json)',
  importBackup: 'Import Backup',
  resetProgress: 'Reset All Progress',
  resetConfirmTitle: 'Reset all progress?',
  resetConfirmDesc: 'This resets you to Level 01 with 0 points. Export a backup first if you want to keep your history.',
  confirmResetBtn: 'Confirm Reset',
  cancelBtn: 'Cancel',
  apkTitle: 'Android Install & APK Packaging',
  apkDesc: 'Works 100% offline with all 1,600 Cambridge words bundled. Install directly on Android or compile an Android .APK with Capacitor.',
  installAndroidApp: 'Install App',
  openApkGuide: 'View APK Build Guide',
  apkGuideTitle: 'Build an Android APK Package',
  apkGuideClose: 'Close Guide',
  pauseTitle: 'Paused',
  resumeBtn: 'Resume',
  backToTitle: 'Title Screen',
  levelClearTitle: 'Level Cleared!',
  levelClearDesc: 'You mastered all 20/20 Cambridge words in this level and unlocked the next stage.',
  allClearTitle: 'All 80 Cambridge Levels Cleared!',
  allClearDesc: 'Congratulations! You mastered all 1,600 vocabulary words from A2 through C2.',
  offlineBanner: 'Offline mode — All 1,600 words and saved progress remain available.',
  controlsHint: 'A–Z Guess · Enter Next · Esc Pause',
  mistakesUnit: 'misses',
  backupSuccess: 'Progress backup downloaded (.json).',
  importSuccess: 'Progress restored successfully!',
  importErrorPrefix: 'Import failed:',
};

export function getStrings(lang: UILang): Strings {
  return lang === 'vi' ? VI : EN;
}
