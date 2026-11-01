const Footer = () => {
  return (
    <footer className="w-full bg-white dark:bg-gray-900 border-t border-gray-200/80 dark:border-gray-800 mt-auto shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-gray-500 dark:text-gray-400">
          <div className="copyright-info text-center sm:text-left">
            <span>
              কপিরাইট © ২০০৯ -{" "}
              {new Date().getFullYear().toLocaleString("bn-BD", {
                useGrouping: false,
              })}{" "}
              রুবেল অটো। সর্বস্বত্ব সংরক্ষিত।
            </span>
          </div>

          <div className="footer-menu text-center sm:text-right">
            <span>ডেভেলপ করেছেন{" - "}</span>
            <a
              href="https://www.wapborhan.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline transition-colors"
            >
              মোঃ বোরহান উদ্দিন
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
